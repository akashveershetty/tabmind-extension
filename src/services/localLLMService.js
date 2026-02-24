import * as webllm from '@mlc-ai/web-llm';

/**
 * LocalLLMService
 * Manages the Gemma 2B model running 100% on-device via WebGPU (WebLLM).
 * No data ever leaves the user's device.
 */

const MODEL_ID = 'gemma-2-2b-it-q4f32_1-MLC';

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

        const response = await this.engine.chat.completions.create({
            messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userContent }
            ],
            temperature: 0.2,
            max_tokens: 150,
            response_format: { type: 'json_object' }
        });

        const raw = response.choices?.[0]?.message?.content?.trim();
        if (!raw) throw new Error('[LocalLLM] Empty response for tab: ' + tab.id);

        try {
            const parsed = JSON.parse(raw);
            return { id: tab.id, ...parsed };
        } catch (e) {
            console.warn('[LocalLLM] Failed to parse JSON for tab, using fallback:', raw);
            return { id: tab.id, category: 'General', emoji: '📂', intent: 'browsing', confidence: 'low' };
        }
    }

    /**
     * Generate a concise summary and next-step suggestion for a group of tabs.
     * @param {string} groupName - The category/project name.
     * @param {Array} tabs - Tabs in this group.
     * @returns {Promise<{ summary: string, nextStep: string }>}
     */
    async generateGroupSummary(groupName, tabs) {
        if (!this.isReady || !this.engine) return null;

        const tabList = tabs.map(t => `- ${t.title} (${t.url})`).join('\n');
        const prompt = `You are a tab organization assistant. Given these browser tabs for the group "${groupName}", provide:
1. A one-sentence summary of what the user is working on.
2. A suggested next action.

Respond ONLY with JSON: {"summary": "...", "nextStep": "..."}

Tabs:
${tabList}`;

        try {
            const response = await this.engine.chat.completions.create({
                messages: [{ role: 'user', content: prompt }],
                temperature: 0.3,
                max_tokens: 200,
                response_format: { type: 'json_object' }
            });
            const raw = response.choices?.[0]?.message?.content?.trim();
            return raw ? JSON.parse(raw) : null;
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
