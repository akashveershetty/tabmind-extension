import * as webllm from '@mlc-ai/web-llm';

/**
 * LocalLLMService
 * Manages the Gemma 2B model running 100% on-device via WebGPU (WebLLM).
 * No data ever leaves the user's device.
 */

const MODEL_ID = 'gemma-2-2b-it-q4f32_1-MLC';

/**
 * WebLLM's WASM layer throws `BindingError: Cannot pass non-string to std::string`
 * if ANY message content field is null, undefined, or not a string.
 * This helper coerces every content to a guaranteed non-empty string and throws
 * a readable JS error BEFORE touching WASM, so you get a useful stack trace.
 */
function safeMessages(messages) {
    return messages.map((msg, i) => {
        const content = msg.content == null ? '' : String(msg.content);
        if (!content) {
            throw new Error(
                `[LocalLLM] Message at index ${i} (role="${msg.role}") has empty content. ` +
                'This would cause a WebAssembly BindingError. Aborting inference.'
            );
        }
        return { ...msg, content };
    });
}

/**
 * Extracts the FIRST complete JSON object from a string using brace-counting.
 * Unlike /\{[\s\S]*\}/ (greedy, picks up to LAST '}'), this stops at the
 * first balanced closing brace, so trailing commentary from Gemma is ignored.
 */
function extractFirstJsonObject(text) {
    const start = text.indexOf('{');
    if (start === -1) return null;
    let depth = 0;
    let inString = false;
    let escaped = false;
    for (let i = start; i < text.length; i++) {
        const ch = text[i];
        if (escaped) { escaped = false; continue; }
        if (ch === '\\' && inString) { escaped = true; continue; }
        if (ch === '"') { inString = !inString; continue; }
        if (!inString) {
            if (ch === '{') depth++;
            if (ch === '}') { depth--; if (depth === 0) return text.slice(start, i + 1); }
        }
    }
    return null; // No complete object found (truncated)
}

/**
 * Try JSON.parse, then attempt to fix truncated output by:
 *   1. Removing trailing commas before ] or }
 *   2. Closing any open string, arrays, and objects
 * Returns parsed object or null.
 */
function repairAndParse(raw) {
    if (!raw) return null;
    // Pass 1: direct parse
    try { return JSON.parse(raw); } catch (_) { }
    // Pass 2: strip trailing commas
    let fixed = raw.replace(/,(\s*[}\]])/g, '$1');
    try { return JSON.parse(fixed); } catch (_) { }
    // Pass 3: close open structures (truncated output)
    let depth = 0, brackets = 0, inString = false, escaped = false;
    for (const ch of fixed) {
        if (escaped) { escaped = false; continue; }
        if (ch === '\\' && inString) { escaped = true; continue; }
        if (ch === '"') { inString = !inString; continue; }
        if (!inString) {
            if (ch === '{') depth++; if (ch === '}') depth--;
            if (ch === '[') brackets++; if (ch === ']') brackets--;
        }
    }
    if (inString) fixed += '"';
    while (brackets > 0) { fixed += ']'; brackets--; }
    while (depth > 0) { fixed += '}'; depth--; }
    try { return JSON.parse(fixed); } catch (_) { return null; }
}


class LocalLLMService {
    constructor() {
        this.engine = null;
        this.isReady = false;
        this.isLoading = false;
        this._initPromise = null;
    }

    /**
     * Check if the browser supports WebGPU (required for Gemma 2B).
     */
    static isWebGPUSupported() {
        return typeof navigator !== 'undefined' && !!navigator.gpu;
    }

    /**
     * Returns true if the model has been downloaded and is ready.
     * Checks if the model cache exists in the browser.
     */
    static async isModelCached() {
        try {
            const cacheNames = await caches.keys();
            return cacheNames.some(name => name.includes('web-llm') || name.includes('mlc'));
        } catch (e) {
            // IndexedDB check fallback
            return false;
        }
    }

    /**
     * Initialize (and optionally download) the local Gemma 2B model.
     * @param {Function} onProgress - Callback({ stage, progress [0–1], text })
     */
    async initialize(onProgress) {
        // Prevent double-initialization
        if (this.isReady) return;
        if (this._initPromise) return this._initPromise;

        if (!LocalLLMService.isWebGPUSupported()) {
            throw new Error('WebGPU is not supported on this device. Please use a modern Chrome/Edge browser.');
        }

        this.isLoading = true;

        this._initPromise = (async () => {
            try {
                console.log('[LocalLLM] Initializing Gemma 2B model...');
                onProgress?.({ stage: 'initializing', progress: 0, text: 'Preparing local AI...' });

                this.engine = await webllm.CreateMLCEngine(MODEL_ID, {
                    initProgressCallback: (report) => {
                        onProgress?.({
                            stage: 'downloading',
                            progress: report.progress,
                            text: report.text
                        });
                    }
                });

                this.isReady = true;
                this.isLoading = false;
                console.log('[LocalLLM] ✅ Gemma 2B model ready!');
                onProgress?.({ stage: 'ready', progress: 1, text: 'Local AI is ready!' });
            } catch (error) {
                this.isLoading = false;
                this._initPromise = null;
                console.error('[LocalLLM] ❌ Failed to initialize model:', error);
                throw error;
            }
        })();

        return this._initPromise;
    }

    /**
     * Analyze a single tab and return its category, emoji, and intent.
     * @param {Object} tab - { id, title, url }
     * @param {string} systemPrompt - The combined system prompt (base + custom instructions + few-shot examples)
     * @returns {Promise<Object>} - { id, category, emoji, intent, confidence }
     */
    async analyzeSingleTab(tab, systemPrompt) {
        if (!this.isReady || !this.engine) {
            throw new Error('[LocalLLM] Model not initialized. Call initialize() first.');
        }

        let domain = tab.url;
        try {
            const url = new URL(tab.url);
            domain = url.hostname.replace('www.', '');
        } catch (e) { /* ignore bad URLs */ }

        const userContent = JSON.stringify({ id: tab.id, title: tab.title?.substring(0, 100), domain });

        // NOTE: Do NOT set response_format: { type: 'json_object' } — Gemma 2B + WebLLM
        // WASM grammar enforcement crashes with BindingError for that mode.
        // We rely on prompt engineering + manual JSON extraction instead.
        const response = await this.engine.chat.completions.create({
            messages: safeMessages([
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
            ]),
            temperature: 0.2,
            max_tokens: 150,
        });

        const raw = response.choices?.[0]?.message?.content?.trim();
        if (!raw) throw new Error('[LocalLLM] Empty response for tab: ' + tab.id);

        // Extract & parse the first balanced JSON object (stops before any trailing commentary)
        const extracted = extractFirstJsonObject(raw);
        const parsed = repairAndParse(extracted || raw);
        if (!parsed) {
            console.warn('[LocalLLM] Failed to parse JSON for tab, using fallback:', raw);
            return { id: tab.id, category: 'General', emoji: '📂', intent: 'browsing', confidence: 'low' };
        }
        return { id: tab.id, ...parsed };
    }

    /**
     * Analyze a batch of tabs in a SINGLE model call.
     * Much more efficient than one-call-per-tab: 20 tabs ≈ 900 tokens total.
     * @param {Array} tabs - Array of { id, title, url }
     * @param {string} systemPrompt - Combined system prompt
     * @returns {Promise<Array>} - Array of { id, category, emoji, intent, confidence }
     */
    async analyzeTabBatch(tabs, systemPrompt) {
        if (!this.isReady || !this.engine) {
            throw new Error('[LocalLLM] Model not initialized.');
        }

        // Slim payload — only what the model needs, titles trimmed to 80 chars
        // Ensure every field is a string so JSON.stringify never produces null values
        const payload = tabs.map(t => {
            let domain = String(t.url || '');
            try { domain = new URL(t.url).hostname.replace('www.', ''); } catch (e) { }
            return {
                id: t.id,
                title: String(t.title ?? '').substring(0, 80) || 'Untitled',
                domain: domain || 'unknown'
            };
        });

        const batchPrompt = `${String(systemPrompt || '')}
Return a JSON array with one object per tab:
[{"id":<n>,"category":"<name>","emoji":"<emoji>","intent":"<type>","confidence":"<level>"},...]`;

        const response = await this.engine.chat.completions.create({
            messages: safeMessages([
                { role: 'system', content: batchPrompt },
                { role: 'user', content: JSON.stringify(payload) }
            ]),
            temperature: 0.2,
            max_tokens: tabs.length * 80, // 80 tokens/tab — long category names need headroom
        });

        const raw = response.choices?.[0]?.message?.content?.trim();
        if (!raw) throw new Error('[LocalLLM] Empty batch response');

        // Extract JSON array — use first '[' to first balanced ']'
        // Also handle truncated arrays with repairAndParse
        const arrStart = raw.indexOf('[');
        if (arrStart === -1) throw new Error('[LocalLLM] No JSON array in batch response');
        // Wrap in a helper object so repairAndParse can close brackets
        const arrRaw = raw.slice(arrStart);
        const arrFixed = repairAndParse('{"a":' + arrRaw + '}');
        if (!arrFixed?.a) throw new Error('[LocalLLM] Could not parse batch JSON array');
        const results = arrFixed.a;

        // Map results back by id — never trust positional indexing (model can reorder)
        const resultMap = new Map(results.map(r => [r.id, r]));
        return tabs.map(t => {
            const r = resultMap.get(t.id);
            if (r) return r;
            // id mismatch (model hallucinated an id) — safe fallback
            console.warn(`[LocalLLM] Batch result missing for tab id ${t.id}, using fallback`);
            return { id: t.id, category: 'General', emoji: '📂', intent: 'other', confidence: 'low' };
        });
    }



    /**
     * Generate a concise summary and actionable next steps for a group of tabs.
     * @param {string} groupName - The category/project name.
     * @param {Array} tabs - Tabs in this group.
     * @returns {Promise<{ summary: string, nextSteps: string[] }>}
     */
    async generateGroupSummary(groupName, tabs) {
        if (!this.isReady || !this.engine) return null;

        // Titles only — URLs inflate token count without adding signal
        const tabList = tabs
            .slice(0, 8) // cap at 8 tabs
            .map(t => `- ${String(t.title ?? 'Untitled').substring(0, 80)}`)
            .join('\n');

        // Few-shot prompt: show the model what a good summary looks like.
        // Emphasise synthesising INTENT across tabs, not just listing them.
        // No response_format — Gemma 2B + WebLLM WASM crashes with json_object mode.
        const prompt = `You explain what a user is trying to accomplish with a group of browser tabs.
Write 1-2 sentences about their GOAL (not a list of tabs), then give 2-3 specific next actions.
Return ONLY JSON: {"summary":"<1-2 sentences on user goal>","nextSteps":["<action 1>","<action 2>","<action 3>"]}

EXAMPLE:
Group: "AI API Setup" | Tabs: "API keys - OpenAI", "Gemini API docs", "OpenAI usage limits"
Output: {"summary":"You're integrating AI APIs and comparing OpenAI vs Gemini. The usage page visits suggest you're monitoring costs as you decide which to adopt.","nextSteps":["Pick one API for your MVP to reduce complexity","Set usage budget alerts to avoid surprise charges","Test the same prompt on both APIs to compare output quality"]}

EXAMPLE:
Group: "React Debugging" | Tabs: "React hydration error - Stack Overflow", "Next.js SSR docs", "React DevTools"
Output: {"summary":"You're debugging a React hydration error, likely in a server-rendered Next.js app. DevTools is open, suggesting active investigation.","nextSteps":["Check for conditional rendering that differs between server and client","Add suppressHydrationWarning only if the mismatch is intentional","Use React DevTools profiler to pinpoint the mismatching component"]}

Now summarize:
Group: "${groupName}" | Tabs:
${tabList}`;

        try {
            const response = await this.engine.chat.completions.create({
                messages: safeMessages([{ role: 'user', content: prompt }]),
                temperature: 0.35,
                max_tokens: 350, // Extra headroom to avoid mid-array truncation
            });
            const raw = response.choices?.[0]?.message?.content?.trim();
            if (!raw) return null;
            // Use brace-balanced extractor then repair truncated JSON
            const parsed = repairAndParse(extractFirstJsonObject(raw) || raw);
            if (!parsed) return null;
            // Normalise: ensure nextSteps is always an array
            const nextSteps = Array.isArray(parsed.nextSteps)
                ? parsed.nextSteps
                : parsed.nextStep
                    ? [parsed.nextStep]
                    : [];
            return { summary: parsed.summary || '', nextSteps };
        } catch (e) {
            console.warn('[LocalLLM] Group summary failed:', e.message);
            return null;
        }
    }

    /**
     * Clean up the engine to free GPU memory.
     */
    async dispose() {
        if (this.engine) {
            await this.engine.unload();
            this.engine = null;
            this.isReady = false;
            this._initPromise = null;
            console.log('[LocalLLM] Engine unloaded and GPU memory freed.');
        }
    }
}

// Singleton instance
const localLLMService = new LocalLLMService();
export default localLLMService;
