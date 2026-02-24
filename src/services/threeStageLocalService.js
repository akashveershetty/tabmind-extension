import localLLMService from './localLLMService';
import continuousLearning from './continuousLearning';
import RuleBasedService from './intelligentRuleBasedFallback';


/**
 * Base categorization system prompt for local Gemma 2B inference.
 * IMPORTANT: Keep this short — Gemma 2B has a 4096-token context window.
 * Tab data + corrections are appended at runtime, so the base prompt must stay under ~150 tokens.
 */
const BASE_CATEGORIZATION_PROMPT = `Categorize this browser tab. Return ONLY JSON:
{"id":<number>,"category":"<name>","emoji":"<emoji>","intent":"<research|work|entertainment|shopping|social|development|other>","confidence":"<high|medium|low>"}
Rules: category=short specific group name, emoji=single emoji char, no markdown.`;

const ruleBasedService = new RuleBasedService();

// Tabs per model call — 15 tabs ≈ ~800 tokens, well within the 4096-token context window.
// Adjust down if you see context overflow errors, up if you want fewer model calls.
const BATCH_SIZE = 15;

class ThreeStageLocalService {

    /**
     * Stage 1: Analyze tabs in token-aware batches.
     * Each batch is a single model call — far more efficient than one call per tab.
     * Falls back gracefully to rule-based on any per-tab or per-batch failure.
     */
    async stage1_categorize(tabs, onProgress) {
        console.log(`[ThreeStage] Stage 1: Categorizing ${tabs.length} tabs in batches of ${BATCH_SIZE}...`);

        const enrichedPrompt = await continuousLearning.buildEnrichedPrompt(BASE_CATEGORIZATION_PROMPT);

        const results = [];
        let completed = 0;

        // Split into chunks that fit within the token budget
        for (let i = 0; i < tabs.length; i += BATCH_SIZE) {
            const chunk = tabs.slice(i, i + BATCH_SIZE);
            try {
                console.log(`[ThreeStage] Batch ${Math.floor(i / BATCH_SIZE) + 1}: analyzing ${chunk.length} tabs...`);
                const batchResults = await localLLMService.analyzeTabBatch(chunk, enrichedPrompt);

                for (const result of batchResults) {
                    // Find the original tab to merge with
                    const tab = chunk.find(t => t.id === result.id) ?? chunk[batchResults.indexOf(result)];
                    const enriched = { ...tab, ...result, isDraft: false, source: 'local-llm' };
                    results.push(enriched);
                    completed++;
                    onProgress?.([enriched], completed, tabs.length);
                }
            } catch (batchError) {
                console.warn(`[ThreeStage] Batch failed, falling back per-tab:`, batchError.message);
                // Per-tab fallback for this chunk so we never lose results
                for (const tab of chunk) {
                    try {
                        const result = await localLLMService.analyzeSingleTab(tab, enrichedPrompt);
                        const enriched = { ...tab, ...result, isDraft: false, source: 'local-llm' };
                        results.push(enriched);
                    } catch (tabError) {
                        console.warn(`[ThreeStage] Per-tab fallback for "${tab.title}":`, tabError.message);
                        const fallback = ruleBasedService.getDraftCategory(tab);
                        results.push({ ...tab, ...fallback, isDraft: true, source: 'rule-based' });
                    }
                    completed++;
                    onProgress?.([results[results.length - 1]], completed, tabs.length);
                }
            }
        }

        return results;
    }



    /**
     * Stage 2: Group tabs by category, merge near-duplicates.
     * Pure client-side grouping logic — no LLM call needed.
     * @param {Array} categorizedTabs - Output of Stage 1.
     * @returns {Object} - Map of { categoryName -> [tabs] }
     */
    stage2_group(categorizedTabs) {
        console.log('[ThreeStage] Stage 2: Grouping tabs...');
        const groups = {};
        for (const tab of categorizedTabs) {
            const key = tab.category || 'General';
            if (!groups[key]) {
                groups[key] = { name: key, emoji: tab.emoji || '📂', tabs: [] };
            }
            groups[key].tabs.push(tab);
        }
        return groups;
    }

    /**
     * Stage 3: Generate summaries for each group (lazy, runs after UI shows).
     * Fires off in background and resolves when all done.
     * @param {Object} groups - Output of Stage 2.
     * @param {Function} onGroupSummary - Callback(groupName, { summary, nextStep })
     */
    async stage3_summarize(groups, onGroupSummary) {
        console.log('[ThreeStage] Stage 3: Generating group summaries...');
        const groupNames = Object.keys(groups);
        const limiter = pLimit(2); // Summaries are heavier, throttle more

        await Promise.all(groupNames.map(name =>
            limiter(async () => {
                try {
                    const group = groups[name];
                    // Only summarize groups with 2+ tabs — single tabs are self-explanatory
                    if (group.tabs.length < 2) return;

                    const result = await localLLMService.generateGroupSummary(name, group.tabs);
                    if (result) {
                        onGroupSummary?.(name, result);
                    }
                } catch (error) {
                    console.warn(`[ThreeStage] Stage 3 summary failed for "${name}":`, error.message);
                }
            })
        ));
    }

    /**
     * Full pipeline: Stage 1 + 2 (Stage 3 is lazy/background).
     * @param {Array} tabs - All open browser tabs.
     * @param {Object} callbacks - { onTabCategorized, onGroupSummary }
     * @returns {Promise<Object>} - { groups, categorizedTabs }
     */
    async run(tabs, callbacks = {}) {
        const { onTabCategorized, onGroupSummary } = callbacks;

        // Stage 1: Categorize each tab
        const categorizedTabs = await this.stage1_categorize(
            tabs,
            (newTabs, completed, total) => onTabCategorized?.(newTabs, completed, total)
        );

        // Stage 2: Group them (instant)
        const groups = this.stage2_group(categorizedTabs);

        // Stage 3: Fire summaries in background (don't await — UI can update as they arrive)
        this.stage3_summarize(groups, onGroupSummary).catch(e =>
            console.warn('[ThreeStage] Stage 3 background error:', e.message)
        );

        return { groups, categorizedTabs };
    }
}

// Singleton instance
const threeStageLocalService = new ThreeStageLocalService();
export default threeStageLocalService;
