import StorageService from './storageService';
import RuleBasedService from './intelligentRuleBasedFallback';
import emojiService from './emojiService';
// Local LLM (On-Device) — feature/local-llm-edition
import localLLMService from './localLLMService';
import threeStageLocalService from './threeStageLocalService';


class AIService {
    constructor() {
        this.storage = new StorageService();
        this.ruleBasedService = new RuleBasedService();
        // Local LLM references (singletons from feature/local-llm-edition)
        this.localLLM = localLLMService;
        this.localPipeline = threeStageLocalService;
    }

    // No-op kept for API compatibility
    async ensureCapabilitiesChecked() { }

    async _withTimeout(promise, ms = 20000, errorMsg = 'AI service timed out') {
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(errorMsg)), ms)
        );
        return Promise.race([promise, timeoutPromise]);
    }

    // Circuit breaker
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
        // 120s — batch inference can take 60-90s for 15 tabs on consumer GPU
        const GLOBAL_TIMEOUT_MS = 120000;
        try {
            return await this._withTimeout(
                this._categorizeMultipleTabsInner(tabs),
                GLOBAL_TIMEOUT_MS,
                'AI timed out'
            );
        } catch (error) {
            console.error(`[AI] ⏱️ Global timeout. Falling back to rule-based.`, error.message);
            this._markAiFailed();
            const results = this.ruleBasedService.categorizeMultipleTabs(tabs);
            return tabs.map(t => results.find(r => r.id === t.id) || t);
        }
    }

    async _categorizeMultipleTabsInner(tabs) {
        console.log(`[AI] Categorizing ${tabs.length} tabs...`);

        // Tier 0: User corrections as instant rules (no model needed)
        const { categorized, remaining } = await this.applyCorrectionsAsRules(tabs);
        if (remaining.length === 0) return categorized;

        // Circuit breaker: skip to rule-based if Local LLM keeps crashing
        if (!this._isAiHealthy()) {
            console.log('[AI] ⚠️ Circuit breaker tripped. Using rule-based fallback.');
            const fallback = this.ruleBasedService.categorizeMultipleTabs(remaining);
            const combined = [...categorized, ...fallback];
            const map = new Map(combined.map(t => [t.id, t]));
            return tabs.map(t => map.get(t.id) || t);
        }

        // ── TIER 1: Local On-Device LLM (Gemma 2B via WebLLM) ─────────────────
        if (this.localLLM.isReady) {
            try {
                console.log(`[AI] ✅ Using Local Gemma 2B for ${remaining.length} tabs...`);
                const { categorizedTabs } = await this.localPipeline.run(remaining);
                const combined = [...categorized, ...categorizedTabs];
                const map = new Map(combined.map(t => [t.id, t]));
                console.log('[AI] ✅ Local LLM categorization succeeded.');
                return tabs.map(t => map.get(t.id) || t);
            } catch (error) {
                this._markAiFailed();
                console.warn('[AI] ❌ Local LLM failed, falling to rule-based...', error.message);
            }
        } else {
            console.log('[AI] ⏭️ Local LLM not ready (model not downloaded). Using rule-based fallback.');
        }

        // ── TIER 2: Rule-based fallback ─────────────────────────────────────────
        console.log('[AI] ⚠️ Using rule-based fallback.');
        const fallback = this.ruleBasedService.categorizeMultipleTabs(remaining);
        const combined = [...categorized, ...fallback];
        const map = new Map(combined.map(t => [t.id, t]));
        return tabs.map(t => map.get(t.id) || t);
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

    async analyzeProject(projectPromise) {
        const project = await Promise.resolve(projectPromise);
        if (!project || !project.tabs || project.tabs.length === 0) return project;
        // Rule-based fallback only — cloud providers removed
        return this.ruleBasedService.analyzeProjectFallback(project);
    }

}

export default AIService;
