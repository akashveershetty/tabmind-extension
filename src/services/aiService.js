import { BATCH_CATEGORIZATION_PROMPT, PROJECT_ANALYSIS_PROMPT, MERGE_ANALYSIS_PROMPT, formatTabsForPrompt } from './prompts';
import StorageService from './storageService';
import ConfigService from './configService';
import GeminiCloudService from './geminiCloudService';
import OpenAIService from './openAIService';
import RuleBasedService from './intelligentRuleBasedFallback';
import emojiService from './emojiService';
// Local LLM (On-Device) — feature/local-llm-edition
import localLLMService from './localLLMService';
import threeStageLocalService from './threeStageLocalService';

class AIService {
    constructor() {
        this.storage = new StorageService();
        this.configService = new ConfigService();
        this.cloudService = new GeminiCloudService();
        this.openAIService = new OpenAIService();
        this.ruleBasedService = new RuleBasedService();
        // Local LLM references (singletons from feature/local-llm-edition)
        this.localLLM = localLLMService;
        this.localPipeline = threeStageLocalService;
    }

    // No-op kept for API compatibility — Gemini Nano has been removed
    async ensureCapabilitiesChecked() { }

    async _withTimeout(promise, ms = 20000, errorMsg = 'AI service timed out') {
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(errorMsg)), ms)
        );
        return Promise.race([promise, timeoutPromise]);
    }

    // Circuit breaker for AI services
    _markAiFailed() {
        this._aiFailureCount = (this._aiFailureCount || 0) + 1;
        this._lastAiFailure = Date.now();
        console.log(`[AI] Failure detected. Count: ${this._aiFailureCount}`);
    }

    _isAiHealthy() {
        // If 3+ failures in last 5 minutes, consider it unhealthy to prevent further hangs
        if (this._aiFailureCount >= 3 && (Date.now() - this._lastAiFailure) < 5 * 60 * 1000) {
            return false;
        }
        return true;
    }

    async categorizeMultipleTabs(tabs) {
        // ── GLOBAL SAFETY TIMEOUT ──
        // Entire waterfall must complete within 45s, otherwise bail to rule-based fallback.
        // This prevents an endless loading screen if all providers hang.
        const GLOBAL_TIMEOUT_MS = 45000;

        try {
            return await this._withTimeout(
                this._categorizeMultipleTabsInner(tabs),
                GLOBAL_TIMEOUT_MS,
                'All AI providers timed out'
            );
        } catch (error) {
            console.error(`[AI] ⏱️ Global timeout (${GLOBAL_TIMEOUT_MS}ms) exceeded. Falling back to rule-based.`, error.message);
            this._markAiFailed();
            const results = this.ruleBasedService.categorizeMultipleTabs(tabs);
            return tabs.map(t => {
                const match = results.find(r => r.id === t.id);
                return match || t;
            });
        }
    }

    async _categorizeMultipleTabsInner(tabs) {
        console.log(`[AI] Categorizing ${tabs.length} tabs...`);

        // Tier 0: Apply user corrections as instant rules (no AI needed)
        const { categorized, remaining } = await this.applyCorrectionsAsRules(tabs);
        if (remaining.length === 0) return categorized;

        // Circuit breaker: skip all AI if recent failures
        if (!this._isAiHealthy()) {
            console.log('[AI] ⚠️ AI circuit breaker tripped. Skipping directly to rule-based fallback.');
            const fallbackResults = this.ruleBasedService.categorizeMultipleTabs(remaining);
            const combined = [...categorized, ...fallbackResults];
            const resultMap = new Map(combined.map(t => [t.id, t]));
            return tabs.map(t => resultMap.get(t.id) || t);
        }

        // ── TIER 1: Local On-Device LLM (Gemma 2B via WebLLM) ──────────────────
        // Only runs if the user has already downloaded + initialized the model.
        if (this.localLLM.isReady) {
            try {
                console.log(`[AI] ✅ Using Local Gemma 2B for ${remaining.length} tabs...`);
                const { categorizedTabs } = await this.localPipeline.run(remaining);
                const combined = [...categorized, ...categorizedTabs];
                const resultMap = new Map(combined.map(t => [t.id, t]));
                console.log('[AI] ✅ Local LLM categorization succeeded.');
                return tabs.map(t => resultMap.get(t.id) || t);
            } catch (error) {
                this._markAiFailed();
                console.warn('[AI] ❌ Local LLM failed, falling through to cloud...', error.message);
            }
        } else {
            console.log('[AI] ⏭️ Local LLM not initialized (model not downloaded yet). Falling to cloud.');
        }

        // Tier 2: Try OpenAI Cloud API (PRIMARY cloud provider)
        const openAIAvailable = await this.openAIService.isAvailable();
        if (openAIAvailable) {
            try {
                // console.log(`[AI] ✅ Using OpenAI Cloud API for ${remaining.length} tabs...`);
                const systemPrompt = await this.getSystemPromptWithExamples();
                const aiResults = await this._withTimeout(
                    this.openAIService.categorizeTabs(remaining, systemPrompt),
                    30000,
                    'OpenAI Cloud API timed out'
                );
                // console.log('[AI] ✅ OpenAI Cloud categorization succeeded');
                const combined = [...categorized, ...aiResults];
                const resultMap = new Map(combined.map(t => [t.id, t]));
                return tabs.map(t => resultMap.get(t.id) || t);
            } catch (error) {
                this._markAiFailed();
                console.warn('[AI] ❌ OpenAI Cloud failed, trying Gemini Cloud...', error.message);
            }
        } else {
            // console.log('[AI] ⏭️ Skipping OpenAI Cloud (no API key configured)');
        }

        // Tier 3: Try Gemini Cloud API (backup)
        const cloudAvailable = await this.cloudService.isAvailable();
        if (cloudAvailable) {
            try {
                // console.log(`[AI] ✅ Using Gemini Cloud API for ${remaining.length} tabs...`);
                const aiResults = await this.cloudService.categorizeTabs(remaining);
                // console.log('[AI] ✅ Gemini Cloud categorization succeeded');
                const combined = [...categorized, ...aiResults];
                const resultMap = new Map(combined.map(t => [t.id, t]));
                return tabs.map(t => resultMap.get(t.id) || t);
            } catch (error) {
                this._markAiFailed();
                console.warn('[AI] ❌ Gemini Cloud failed, using rule-based fallback...', error.message);
            }
        } else {
            // console.log('[AI] ⏭️ Skipping Gemini Cloud (no API key configured)');
        }

        // Tier 4: Rule-based fallback (with consolidation)
        console.log('[AI] ⚠️ Using rule-based fallback (no AI available)');
        const fallbackResults = this.ruleBasedService.categorizeMultipleTabs(remaining);
        const combined = [...categorized, ...fallbackResults];
        const resultMap = new Map(combined.map(t => [t.id, t]));
        return tabs.map(t => resultMap.get(t.id) || t);
    }

    async applyCorrectionsAsRules(tabs) {
        const categorized = [];
        const remaining = [];
        let corrections = [];

        try {
            // Get all corrections (or enough to cover common domains)
            corrections = await this.storage.getCorrections('categorization', 100);
        } catch (e) {
            console.warn('Failed to load corrections for rules', e);
        }

        // Create a quick lookup map: hostname -> category
        // Use most recent correction for each hostname
        const ruleMap = new Map(); // hostname -> categoryName
        // Reverse iterate to get newest first? getCorrections returns sorted by new desc.
        // So iterate normal, verify uniqueness.
        for (const c of corrections) {
            if (!ruleMap.has(c.input)) {
                ruleMap.set(c.input, c.output);
            }
        }

        for (const tab of tabs) {
            try {
                const hostname = new URL(tab.url).hostname.replace('www.', '');
                if (ruleMap.has(hostname)) {
                    // Apply rule!
                    const catName = ruleMap.get(hostname);
                    categorized.push({
                        ...tab,
                        category: catName, // We might need to map name to an ID/Emoji too?
                        categoryName: catName,
                        // Simple emoji mapping fallback
                        emoji: this.getEmojiForCategory(catName)
                    });
                } else {
                    remaining.push(tab);
                }
            } catch (e) {
                remaining.push(tab);
            }
        }

        return { categorized, remaining };
    }

    getEmojiForCategory(category) {
        return emojiService.getEmojiForCategory(category);
    }

    async learnFromCorrection(type, input, output) {
        try {
            await this.storage.saveCorrection({
                type,
                input,
                output,
                timestamp: Date.now()
            });
            console.log(`[AI Learning] Saved correction for ${input} -> ${output}`);
        } catch (e) {
            console.error('Failed to save correction', e);
        }
    }

    async getSystemPromptWithExamples() {
        // Fetch recent corrections
        let examplesText = "";
        try {
            const corrections = await this.storage.getCorrections('categorization', 20);
            if (corrections.length > 0) {
                examplesText = "\n\nUser Preferences (Follow these STRICTLY):\n";
                corrections.forEach(c => {
                    examplesText += `- Domains matching "${c.input}" belong to "${c.output}"\n`;
                });
            }
        } catch (e) {
            console.warn("Failed to load corrections", e);
        }

        // Incorporate user feedback
        let feedbackText = "";
        try {
            const feedback = await this.storage.getFeedback(null, 20);
            const negativeWithComments = feedback.filter(f => !f.isHelpful && f.comment && f.comment.trim());
            if (negativeWithComments.length > 0) {
                feedbackText = "\n\nPast user complaints about grouping (avoid these patterns):\n";
                negativeWithComments.slice(0, 5).forEach(f => {
                    feedbackText += `- "${f.comment}"\n`;
                });
            }
        } catch (e) {
            console.warn("Failed to load feedback", e);
        }

        // Try getting remote prompt first
        const config = await this.configService.getPrompts();
        if (config && config.categorizationPrompt) {
            return `${config.categorizationPrompt}\n${examplesText}${feedbackText}`;
        }

        // Use centralized prompt
        return BATCH_CATEGORIZATION_PROMPT + `\n${examplesText}\n${feedbackText}`;
    }




    async analyzeProject(projectPromise, context = 'default', instruction = '') {
        // Support passing a promise (from ProjectService creation) or object
        const project = await Promise.resolve(projectPromise);
        if (!project || !project.tabs || project.tabs.length === 0) return project;

        // ── GLOBAL SAFETY TIMEOUT ──
        // Prevents endless loading on project analysis
        try {
            return await this._withTimeout(
                this._analyzeProjectInner(project, context, instruction),
                30000,
                'Project analysis timed out'
            );
        } catch (error) {
            console.error(`[AI] ⏱️ Project analysis global timeout. Using fallback.`, error.message);
            this._markAiFailed();
            return this.ruleBasedService.analyzeProjectFallback(project);
        }
    }

    async _analyzeProjectInner(project, context, instruction) {

        // Circuit breaker check
        if (!this._isAiHealthy()) {
            console.log('[AI] ⚠️ AI service previously failed/timed out. Skipping directly to fallback analysis.');
            return this.ruleBasedService.analyzeProjectFallback(project);
        }

        console.log(`[AI] Analyzing project "${project.title}" (${project.tabs.length} tabs) [Context: ${context}]`);

        // Select prompt template based on context
        let template = await this.getAnalysisPrompt();
        if (context === 'merge') {
            template = MERGE_ANALYSIS_PROMPT;
        }

        // Prepare the enhanced prompt with placeholders filled
        const tabsList = formatTabsForPrompt(project.tabs);
        const filledPrompt = template
            .replace('{category}', project.title)
            .replace('{intent}', project.intent || 'Project')
            .replace('{instruction}', instruction || 'User merged groups manually.')
            .replace('{tabs_list}', tabsList);

        // Tier 1: Try OpenAI Cloud API (PRIMARY cloud provider)
        const openAIAvailable = await this.openAIService.isAvailable();
        if (openAIAvailable) {
            try {
                console.log('[AI] ✅ Generating analysis with OpenAI Cloud API...');
                const analysis = await this._withTimeout(
                    this.openAIService.analyzeProject(project, filledPrompt),
                    15000,
                    'OpenAI Cloud analysis timed out'
                );
                // console.log('[AI] ✅ OpenAI Cloud analysis succeeded');
                return { ...project, ...analysis };
            } catch (error) {
                this._markAiFailed();
                console.warn('[AI] ❌ OpenAI Cloud analysis failed, trying Gemini Cloud...', error.message);
            }
        } else {
            console.log('[AI] ⏭️ Skipping OpenAI Cloud analysis (no API key)');
        }

        // Tier 2: Try Gemini Cloud API (backup)
        const cloudAvailable = await this.cloudService.isAvailable();
        if (cloudAvailable) {
            try {
                // console.log('[AI] ✅ Generating analysis with Gemini Cloud API...');
                const analysis = await this.cloudService.analyzeProject(project, filledPrompt);
                // console.log('[AI] ✅ Gemini Cloud analysis succeeded');
                return { ...project, ...analysis };
            } catch (error) {
                this._markAiFailed();
                console.warn('[AI] ❌ Gemini Cloud analysis failed, using fallback...', error.message);
            }
        } else {
            console.log('[AI] ⏭️ Skipping Gemini Cloud analysis (no API key)');
        }

        // Tier 3: Rule-based fallback
        console.log('[AI] ⚠️ Using fallback analysis for "' + project.title + '"');
        return this.ruleBasedService.analyzeProjectFallback(project);
    }

    async getAnalysisPrompt() {
        // Try remote prompt first
        const config = await this.configService.getPrompts();
        if (config && config.analysisPrompt) {
            return config.analysisPrompt;
        }

        // Use centralized prompt
        return PROJECT_ANALYSIS_PROMPT;
    }




}

export default AIService;
