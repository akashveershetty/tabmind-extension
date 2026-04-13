import StorageService from './storageService';
import emojiService from './emojiService';
// V1 Local Intelligent Architecture Services
import localLLMService from './localLLMService';
import ruleEngine from './ruleEngine';
import embeddingEngine from './embeddingEngine';
import clusteringEngine from './clusteringEngine';
import memoryService from './memoryService';
import { trackEvent } from '../utils/analytics';

class AIService {
    constructor() {
        this.storage = new StorageService();
        this.localLLM = localLLMService;
        this.ruleEngine = ruleEngine;
        this.embeddingEngine = embeddingEngine;
        this.clusteringEngine = clusteringEngine;
        this.memoryService = memoryService;
    }

    // No-op kept for API compatibility
    async ensureCapabilitiesChecked() { }

    async _withTimeout(promise, ms = 20000, errorMsg = 'AI service timed out') {
        const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error(errorMsg)), ms)
        );
        return Promise.race([promise, timeoutPromise]);
    }

    // Circuit breaker — persisted to chrome.storage.session so it survives panel reloads
    async _markAiFailed() {
        const prev = await this._getCBState();
        const next = {
            count: (prev.count || 0) + 1,
            lastFailure: Date.now()
        };
        console.log(`[AI] Failure detected. Count: ${next.count}`);
        try {
            await chrome.storage.session.set({ __cb: next });
        } catch (e) {
            // session storage unavailable (e.g. unit tests) — keep in memory as fallback
            this.__cbMem = next;
        }
    }

    async _getCBState() {
        try {
            const data = await chrome.storage.session.get('__cb');
            return data.__cb || {};
        } catch (e) {
            return this.__cbMem || {};
        }
    }

    async _isAiHealthy() {
        const { count = 0, lastFailure = 0 } = await this._getCBState();
        // If 3+ failures in last 5 minutes, consider it unhealthy to prevent further hangs
        if (count >= 3 && (Date.now() - lastFailure) < 5 * 60 * 1000) {
            return false;
        }
        return true;
    }

    async categorizeMultipleTabs(tabs) {
        // 300s — batch inference can take longer since we generate per-tab summaries
        const GLOBAL_TIMEOUT_MS = 300000;
        try {
            return await this._withTimeout(
                this._categorizeMultipleTabsInner(tabs),
                GLOBAL_TIMEOUT_MS,
                'AI timed out'
            );
        } catch (error) {
            console.error(`[AI] ⏱️ Global timeout. Returning unassigned tabs.`, error.message);
            await this._markAiFailed();
            return tabs;
        }
    }

    async _categorizeMultipleTabsInner(tabs) {
        console.log(`[AI] Categorizing ${tabs.length} tabs via V1 Local Architecture...`);

        // Step 1: Deterministic Rule Engine
        const categorizedByRules = [];
        const afterRules = [];

        for (const tab of tabs) {
            const ruleMatch = await this.ruleEngine.getCategory(tab);
            if (ruleMatch) {
                categorizedByRules.push({
                    ...tab,
                    category: ruleMatch.category,
                    categoryName: ruleMatch.category,
                    emoji: emojiService.getEmojiForCategory(ruleMatch.category)
                });
            } else {
                afterRules.push(tab);
            }
        }

        if (afterRules.length === 0) return categorizedByRules;

        // Step 2: Embedding Similarity Engine
        const categorizedByEmbeddings = [];
        const afterEmbeddings = [];

        for (const tab of afterRules) {
            const embedMatch = await this.embeddingEngine.categorizeTab(tab);
            if (embedMatch) {
                categorizedByEmbeddings.push({
                    ...tab,
                    category: embedMatch.category,
                    categoryName: embedMatch.category,
                    emoji: emojiService.getEmojiForCategory(embedMatch.category)
                });
            } else {
                afterEmbeddings.push({
                    ...tab,
                    category: 'Uncategorized',
                    categoryName: 'Uncategorized',
                    emoji: '📂'
                });
            }
        }

        const allPreCategorized = [...categorizedByRules, ...categorizedByEmbeddings, ...afterEmbeddings];

        // Step 3: Clustering Layer
        const clusters = this.clusteringEngine.clusterTabs(allPreCategorized);

        // Circuit breaker: skip to rule-based or return as is if Local LLM keeps crashing
        if (!await this._isAiHealthy() || !this.localLLM.isReady) {
            console.log('[AI] ⚠️ LLM not ready or circuit breaker tripped. Returning pre-clustered tabs.');
            trackEvent('ai_fallback_used');
            const map = new Map(allPreCategorized.map(t => [t.id, t]));
            return tabs.map(t => map.get(t.id) || t);
        }

        // Step 4: LLM Refinement Layer
        console.log(`[AI] ✅ Using Local LLM to refine ${clusters.length} clusters...`);
        const refinedTabs = [];
        const context = {
            frequentCategories: this.memoryService.getTopCategories(),
            frequentDomains: this.memoryService.getTopDomains()
        };

        for (const cluster of clusters) {
            const refinement = await this.localLLM.refineCluster(cluster, context);

            for (const tab of cluster.tabs) {
                if (refinement) {
                    refinedTabs.push({
                        ...tab,
                        category: refinement.groupName, // mapped to category for UI
                        categoryName: refinement.groupName,
                        emoji: refinement.emoji,
                        intent: refinement.intent,
                        summary: refinement.summary,
                        nextSteps: refinement.nextSteps
                    });
                } else {
                    refinedTabs.push(tab);
                }
            }
        }

        const map = new Map(refinedTabs.map(t => [t.id, t]));
        return tabs.map(t => map.get(t.id) || t);
    }

    // Legacy method maintained for UI compatibility, now a no-op since MemoryService handles rules
    async applyCorrectionsAsRules(tabs) {
        return { categorized: [], remaining: tabs };
    }

    async learnFromCorrection(oldCategory, newCategory, tabs) {
        try {
            await this.memoryService.learnFromCorrection(oldCategory, newCategory, tabs);
            console.log(`[AI Learning] Saved correction for ${newCategory}`);
        } catch (e) {
            console.error('Failed to save correction', e);
        }
    }
    async analyzeProject(projectPromise) {
        const project = await Promise.resolve(projectPromise);
        return project;
    }
}

// Singleton — one instance per JS runtime, preserving in-memory circuit breaker state
export default new AIService();
