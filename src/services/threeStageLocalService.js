import localLLMService from './localLLMService';
import continuousLearning from './continuousLearning';
import RuleBasedService from './intelligentRuleBasedFallback';
import pLimit from 'p-limit';

/**
 * Base categorization system prompt for local Gemma 2B inference.
 * Will be enriched at runtime with learned user context by ContinuousLearningService.
 */
const BASE_CATEGORIZATION_PROMPT = `You are a browser tab categorization assistant running 100% on-device.

For each tab, return ONLY valid JSON in this exact format:
{"id": <number>, "category": "<Group Name>", "emoji": "<single emoji>", "intent": "<one of: research|work|entertainment|shopping|social|development|other>", "confidence": "<high|medium|low>"}

Rules:
- Use 4-8 meaningful, specific groups (not generic like "Other" or "Misc").
- Group similar topics together aggressively. 
- "emoji" must be a single relevant emoji character.
- Respond ONLY with the JSON object — no markdown, no explanation.`;

const ruleBasedService = new RuleBasedService();
const CONCURRENCY = 3; // Process up to 3 tabs concurrently with local GPU

class ThreeStageLocalService {

    /**
     * Stage 1: Analyze individual tabs for category + intent.
     * Runs in parallel batches using the local Gemma 2B model.
     * @param {Array} tabs - Raw tab objects from the browser.
     * @param {Function} onProgress - Progressive UI update callback.
     * @returns {Promise<Array>} - Tabs enriched with category, emoji, intent.
     */
    async stage1_categorize(tabs, onProgress) {
        console.log(`[ThreeStage] Stage 1: Categorizing ${tabs.length} tabs locally...`);

        // Build the enriched prompt once for the whole batch (inject learned context)
        const enrichedPrompt = await continuousLearning.buildEnrichedPrompt(BASE_CATEGORIZATION_PROMPT);

        const limiter = pLimit(CONCURRENCY);
        const results = [];
        let completed = 0;

        await Promise.all(tabs.map(tab =>
            limiter(async () => {
                try {
                    const result = await localLLMService.analyzeSingleTab(tab, enrichedPrompt);
                    const enriched = { ...tab, ...result, isDraft: false, source: 'local-llm' };
                    results.push(enriched);
                    completed++;
                    onProgress?.([enriched], completed, tabs.length);
                } catch (error) {
                    console.warn(`[ThreeStage] Stage 1 fallback for tab "${tab.title}":`, error.message);
                    // Graceful per-tab fallback
                    const fallback = ruleBasedService.getDraftCategory(tab);
                    const enriched = { ...tab, ...fallback, isDraft: true, source: 'rule-based' };
                    results.push(enriched);
                    completed++;
                    onProgress?.([enriched], completed, tabs.length);
                }
            })
        ));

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
