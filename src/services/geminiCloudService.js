import { BATCH_CATEGORIZATION_PROMPT, PROJECT_ANALYSIS_PROMPT, idealCategoryRange } from './prompts';
import PatternDetector from './patternDetector';
import CacheService from './cacheService';
import RuleBasedService from './intelligentRuleBasedFallback';
import StorageService from './storageService';
import pLimit from 'p-limit';

// Configuration for Adaptive AI
const CONFIG = {
    BATCH_SIZE: 15, // Keep at 15
    MAX_CONCURRENT: 1, // Keep at 1
    TIMEOUT_PER_BATCH: 45000, // Reduced slightly to fail faster if stuck
    SIMPLE_TIMEOUT: 20000,
    MAX_RETRIES: 2, // Reduced retries since we want to fail fast on 429s

    // Model selection
    MODELS: {
        SIMPLE: 'gemini-2.0-flash',
        GOAL_BASED: 'gemini-2.0-flash'
    },

    API_URLS: {
        'v1': 'https://generativelanguage.googleapis.com/v1/models',
        'v1beta': 'https://generativelanguage.googleapis.com/v1beta/models'
    }
};

class GeminiCloudService {
    constructor() {
        this.patternDetector = new PatternDetector();
        this.cacheService = new CacheService();
        this.ruleBasedService = new RuleBasedService(); // Intelligent Fallback
        this.storageService = new StorageService();
    }

    async getApiKey() {
        try {
            const userKey = await this.loadChromeSetting('gemini_api_key', null);
            if (userKey && userKey.trim()) return userKey.trim();
        } catch (e) { }
        return process.env.GEMINI_API_KEY || null;
    }

    async loadChromeSetting(key, defaultValue = null) {
        if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) {
            return defaultValue;
        }
        return new Promise((resolve) => {
            try {
                chrome.storage.local.get([key], (result) => {
                    if (chrome.runtime.lastError) {
                        console.warn(`[TabMind] chrome.storage error for '${key}':`, chrome.runtime.lastError.message);
                        resolve(defaultValue);
                        return;
                    }
                    resolve(result[key] !== undefined ? result[key] : defaultValue);
                });
            } catch (e) {
                console.warn(`[TabMind] Failed to read chrome.storage for '${key}':`, e);
                resolve(defaultValue);
            }
        });
    }

    async isAvailable() {
        const key = await this.getApiKey();
        return !!key;
    }

    /**
     * Main entry point: Categorize tabs with intelligent routing
     * @param {Array<Tab>} tabs - Full tab objects
     * @param {Function} onProgress - Callback for progressive updates (batch results)
     * @returns {Promise<Array<CategorizedTab>>}
     */
    async categorizeTabs(tabs, onProgress) {
        console.log(`[TabMind] Starting categorization for ${tabs.length} tabs`);
        const apiKey = await this.getApiKey();

        if (!apiKey) {
            throw new Error('No Gemini API key available');
        }

        // Safe callback check for legacy callers
        const safeOnProgress = typeof onProgress === 'function' ? onProgress : null;

        // Step 1: Check cache for all tabs
        const cacheResults = await Promise.all(
            tabs.map(tab => this.cacheService.getCategory(tab.url))
        );

        const cachedTabs = [];
        const uncachedTabs = [];
        const uncachedOriginalIndices = [];

        tabs.forEach((tab, index) => {
            // Ignore cache if it's "Uncategorized" — we want to try again with improved logic/AI
            if (cacheResults[index] && cacheResults[index].category !== 'Uncategorized') {
                cachedTabs.push({
                    ...tab,
                    ...cacheResults[index],
                    isCached: true,
                    isDraft: false
                });
            } else {
                uncachedTabs.push(tab);
                uncachedOriginalIndices.push(index);
            }
        });

        console.log(`[TabMind] Cache: ${cachedTabs.length} hits, ${uncachedTabs.length} misses`);

        // Step 2: Return cached immediately via callback
        if (cachedTabs.length > 0) {
            safeOnProgress?.(cachedTabs);
        }

        // If all cached, we're done
        if (uncachedTabs.length === 0) {
            return cachedTabs;
        }

        // Step 3: Analyze pattern for uncached tabs
        const pattern = this.patternDetector.analyzeTabPattern(uncachedTabs);
        console.log(`[TabMind] Pattern detected:`, pattern);

        // Step 4: Process in batches
        const batches = this.chunkArray(uncachedTabs, CONFIG.BATCH_SIZE);
        const limiter = pLimit(CONFIG.MAX_CONCURRENT);

        const allResults = [...cachedTabs];

        const batchPromises = batches.map((batch, batchIndex) =>
            limiter(async () => {
                try {
                    // console.log(`[TabMind] Processing batch ${batchIndex + 1}/${batches.length}`);

                    // Simplify payload
                    const simplifiedBatch = batch.map(this.simplifyTabPayload);

                    // Use unified enhanced prompt for all batches (Stage 1+2)
                    let promptTemplate = BATCH_CATEGORIZATION_PROMPT;

                    // Inject Memory (Corrections & Feedback)
                    try {
                        const corrections = await this.storageService.getCorrections('categorization', 20);
                        if (corrections.length > 0) {
                            promptTemplate += "\n\nUser Preferences (Follow these STRICTLY):\n" +
                                corrections.map(c => `- Domains matching "${c.input}" belong to "${c.output}"`).join('\n');
                        }

                        const feedback = await this.storageService.getFeedback(null, 20);
                        const negativeWithComments = feedback.filter(f => !f.isHelpful && f.comment && f.comment.trim());
                        if (negativeWithComments.length > 0) {
                            promptTemplate += "\n\nPast user complaints about grouping (AVOID these patterns):\n" +
                                negativeWithComments.slice(0, 5).map(f => `- "${f.comment}"`).join('\n');
                        }
                    } catch (e) {
                        console.warn('[GeminiCloud] Failed to load memory (corrections/feedback)', e);
                    }

                    // Load preferred model from chrome storage
                    let storedModel = await this.loadChromeSetting('gemini_model', null);

                    // Strict whitelist to prevent 404s on invalid/deprecated models
                    const allowedModels = ['gemini-2.0-flash', 'gemini-1.5-flash'];
                    if (storedModel && !allowedModels.includes(storedModel)) {
                        console.warn(`[TabMind] Invalid/Deprecated model found in settings: ${storedModel}. Falling back to default.`);
                        storedModel = null;
                    }

                    // Force Flash to prevent rate limits default, or use user choice
                    let model = storedModel || CONFIG.MODELS.SIMPLE;

                    const timeoutMs = CONFIG.TIMEOUT_PER_BATCH;

                    // Add project + category-count guidance
                    const totalTabCount = tabs.length;
                    const [minGroups, maxGroups] = idealCategoryRange(totalTabCount);
                    let contextualPrompt = promptTemplate +
                        `\n\nFOR THIS BATCH: There are ${totalTabCount} total tabs. Target ${minGroups}-${maxGroups} groups total (not per batch). Merge aggressively.`;
                    if (pattern.projectType) {
                        contextualPrompt += `\nContext: User appears to be working on a "${pattern.projectType}" project.`;
                    }

                    // Generate with Retry + Timeout
                    const results = await this.retryWithBackoff(async () => {
                        return await Promise.race([
                            this.generateContent(simplifiedBatch, contextualPrompt, model, apiKey),
                            this.timeout(timeoutMs)
                        ]);
                    });

                    // Merge with original tab data and normalize
                    const enrichedResults = results.map((result) => {
                        // Find original tab in batch by ID
                        const originalTab = batch.find(t => t.id === result.id);
                        if (!originalTab) return null;

                        return {
                            ...originalTab,
                            category: result.category || 'Uncategorized',
                            emoji: result.emoji || '📂',
                            intent: result.intent,
                            isTransient: result.isTransient,
                            // Summary/Next Steps are now handled by analyzeProject (Stage 3), 
                            // so we don't need them here per tab.
                            isDraft: false,
                            confidence: result.confidence || 'medium',
                            model: model
                        };
                    }).filter(Boolean);

                    // Progressive UI update
                    safeOnProgress?.(enrichedResults);

                    // Cache for future
                    await this.cacheService.saveBatch(
                        enrichedResults.map(r => ({
                            url: r.url,
                            category: r.category,
                            emoji: r.emoji,
                            summary: r.summary,
                            next_steps: r.next_steps,
                            intent: r.intent,
                            isTransient: r.isTransient,
                            confidence: r.confidence
                        }))
                    );

                    allResults.push(...enrichedResults);

                } catch (error) {
                    const isQuotaError = error.message.includes('429') || error.message.includes('limit: 0');
                    if (isQuotaError) {
                        console.warn(`[TabMind] ⚠️ Batch ${batchIndex + 1} quota exhausted (falling back to rules):`, error.message);
                    } else {
                        console.warn(`[TabMind] ⚠️ Batch ${batchIndex + 1} failed (falling back to rules):`, error.message);
                    }

                    // Track batch error
                    const analytics = (await import('./analyticsService')).default;
                    analytics.track('api_error', {
                        provider: 'gemini',
                        error: error.message,
                        batchIndex: batchIndex + 1
                    });

                    // Graceful degradation: use rule-based fallback for this batch
                    const draftResults = batch.map(tab => ({
                        ...tab,
                        ...this.ruleBasedService.getDraftCategory(tab),
                        isDraft: true, // Mark as draft/fallback so user knows
                        error: true,
                        errorMessage: error.message
                    }));

                    safeOnProgress?.(draftResults);
                    allResults.push(...draftResults);
                }
            })
        );

        await Promise.all(batchPromises);

        // ─── FINAL RESULT VALIDATION ───
        // Check for critical failures that should trigger a full fallback
        const criticalError = allResults.find(r => {
            if (!r.error || !r.errorMessage) return false;
            const msg = r.errorMessage.toLowerCase();
            return (
                msg.includes('limit: 0') || // Quota exhausted
                msg.includes('429') ||      // Rate limit / Quota
                msg.includes('quota') ||    // Generic quota
                msg.includes('401') ||      // Invalid API key
                msg.includes('403')         // Permission denied
            );
        });

        if (criticalError) {
            console.warn(`[TabMind] 🚨 Critical error detected in batch results (Quota/Auth). Triggering full fallback.`);
            throw new Error(`Gemini Cloud Critical Failure: ${criticalError.errorMessage}`);
        }

        // Also check if too many failures occurred (e.g. > 80% failed)
        // This handles cases where we have partial success but mostly garbage/errors
        const failureCount = allResults.filter(r => r.isDraft || r.error).length;
        if (failureCount > 0 && (failureCount / allResults.length) > 0.8) {
            const sampleError = allResults.find(r => r.errorMessage)?.errorMessage || 'High failure rate';
            throw new Error(`Gemini Cloud: ${failureCount}/${allResults.length} tabs failed. Triggering fallback. Root cause: ${sampleError}`);
        }

        console.log(`[TabMind] Categorization complete: ${allResults.length} tabs`);
        return allResults;
    }

    async retryWithBackoff(fn, retries = CONFIG.MAX_RETRIES, delay = 2000) {
        try {
            return await fn();
        } catch (error) {
            if (retries === 0) throw error;

            const errorMessage = error.message.toLowerCase();

            // ─── NON-TRANSIENT ERRORS: Never retry these ───
            // 404 = model/endpoint not found, 401/403 = bad API key
            if (errorMessage.includes('error 404') || errorMessage.includes('error 401') || errorMessage.includes('error 403')) {
                console.error(`[TabMind] ❌ Non-retryable error detected. Skipping retries.`);
                throw error;
            }

            // ─── QUOTA EXHAUSTION: Don't retry if free tier is fully used up ───
            // Check for explicit "limit: 0" (seen with gemini-2.0-flash) or "quota exceeded"
            if (errorMessage.includes('limit: 0') || errorMessage.includes('quota exceeded')) {
                console.warn('[TabMind] 🚫 Gemini quota exhausted. Failing fast.');
                throw error;
            }

            // Only retry transient errors: 429 (temp rate limit), 503, timeout, network
            const isRetryable =
                errorMessage.includes('429') ||
                errorMessage.includes('503') ||
                errorMessage.includes('timeout') ||
                errorMessage.includes('fetcherror') ||
                errorMessage.includes('failed to fetch') ||
                errorMessage.includes('networkerror');

            if (!isRetryable) throw error;

            console.warn(`[TabMind] Retrying API call... attempts left: ${retries}. Error: ${error.message.substring(0, 200)}`);

            // Smart Retry: Check if error specifies a wait time (cap at 30s)
            let waitTime = delay;
            const waitMatch = errorMessage.match(/retry in ([\d\.]+)s/);
            if (waitMatch && waitMatch[1]) {
                waitTime = Math.min(Math.ceil(parseFloat(waitMatch[1]) * 1000) + 1000, 30000);
                // console.warn(`[TabMind] Respecting API rate limit. Waiting ${waitTime}ms before retry...`);
            }

            await new Promise(resolve => setTimeout(resolve, waitTime));
            return this.retryWithBackoff(fn, retries - 1, waitMatch ? delay : Math.min(delay * 2, 30000));
        }
    }

    // Generic generation method used by batching and project analysis
    async generateContent(jsonData, systemPrompt, model, apiKey) {
        const userPrompt = JSON.stringify(jsonData);
        const apiUrl = `${CONFIG.API_URLS['v1beta']}/${model}:generateContent`;

        const requestBody = {
            contents: [{
                parts: [{ text: `SYSTEM:\n${systemPrompt}\n\nUSER DATA:\n${userPrompt}` }]
            }],
            generationConfig: {
                temperature: 0.1,
                maxOutputTokens: 8192,
                responseMimeType: "application/json"
            }
        };

        const response = await fetch(`${apiUrl}?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(requestBody)
        });

        if (!response.ok) {
            const errorText = await response.text().catch(() => '(no body)');
            throw new Error(`Gemini API error ${response.status}: ${errorText.substring(0, 1000)}`);
        }

        const data = await response.json();
        const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

        if (!rawText) throw new Error('Empty response from Gemini');

        // Clean up markdown code blocks if present
        let cleanText = rawText.replace(/```json/g, '').replace(/```/g, '').trim();

        // Try direct parse first
        try {
            return JSON.parse(cleanText);
        } catch (e) {
            // Strategy 2: Extract JSON array via regex if direct parse fails
            const arrayMatch = cleanText.match(/\[\s*\{[\s\S]*\}\s*\]/);
            if (arrayMatch) {
                try {
                    return JSON.parse(arrayMatch[0]);
                } catch (e2) {
                    console.error('[GeminiCloud] Regex extraction failed:', e2);
                }
            }

            console.error('[GeminiCloud] Failed to parse JSON:', rawText);
            throw new Error(`Failed to parse JSON: ${cleanText.substring(0, 200)}...`);
        }
    }

    /**
     * Analyze a single project with specific prompt (Stage 3)
     */
    async analyzeProject(project, promptOverride) {
        const apiKey = await this.getApiKey();
        if (!apiKey) throw new Error('No API key');

        // Allow overriding the prompt (e.g. enriched with instructions)
        // If not overridden, we would use default template, but aiService always passes filled prompt now.
        const effectivePrompt = promptOverride || PROJECT_ANALYSIS_PROMPT;

        console.log(`[GeminiCloud] Analyzing project: ${project.title}`);

        // We pass empty object as user data because the prompt already contains the tabs list
        // Load preferred model from chrome storage
        let storedModel = await this.loadChromeSetting('gemini_model', null);

        // Strict whitelist
        const allowedModels = ['gemini-2.0-flash', 'gemini-1.5-flash'];
        if (storedModel && !allowedModels.includes(storedModel)) {
            console.warn(`[TabMind] Invalid/Deprecated model found in settings: ${storedModel}. Falling back to default.`);
            storedModel = null;
        }

        const model = storedModel || CONFIG.MODELS.GOAL_BASED;

        try {
            return await this.retryWithBackoff(async () => {
                // 120s timeout for deep analysis (Stage 3 can be slow)
                return Promise.race([
                    this.generateContent({}, effectivePrompt, model, apiKey),
                    this.timeout(120000)
                ]);
            });
        } catch (error) {
            console.error(`[GeminiCloud] Project analysis failed: ${error.message}`);
            // Fallback to rule-based analysis instead of crashing
            return this.ruleBasedService.analyzeProjectFallback(project);
        }
    }

    // Kept for backward compatibility but delegates to unified logic
    async generateBatch(simplifiedTabs, systemPrompt, model, apiKey) {
        return this.generateContent(simplifiedTabs, systemPrompt, model, apiKey);
    }

    simplifyTabPayload(tab) {
        let domain = '';
        try {
            const urlObj = new URL(tab.url);
            const pathSegments = urlObj.pathname.split('/').filter(Boolean);
            const firstSegment = pathSegments[0] || '';
            domain = urlObj.hostname + (firstSegment ? `/${firstSegment}` : '');
        } catch (e) {
            domain = tab.url;
        }

        return {
            id: tab.id,
            title: tab.title ? tab.title.substring(0, 100) : '', // Truncate title
            domain: domain
        };
    }

    chunkArray(array, size) {
        const chunks = [];
        for (let i = 0; i < array.length; i += size) {
            chunks.push(array.slice(i, i + size));
        }
        return chunks;
    }

    timeout(ms) {
        return new Promise((_, reject) =>
            setTimeout(() => reject(new Error(`Batch timeout after ${ms}ms`)), ms)
        );
    }
}

export default GeminiCloudService;
