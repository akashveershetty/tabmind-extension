import localLLMService from './localLLMService';
import continuousLearning from './continuousLearning';
import RuleBasedService from './intelligentRuleBasedFallback';


/**
 * Base categorization system prompt for local Gemma 2B inference.
 * Includes few-shot examples so Gemma 2B understands goal-oriented naming.
 * Keep under ~500 tokens — tab payload is appended at runtime.
 */
const BASE_CATEGORIZATION_PROMPT = `You categorize browser tabs by what the user is trying to accomplish.
Return a JSON array — one object per tab.
Format: {"id":<number>,"category":"<2-4 word goal name>","emoji":"<emoji>","intent":"<research|work|entertainment|social|development>","confidence":"<high|medium|low>"}

RULES:
- category = user's GOAL, not the website (e.g. "AI API Setup" not "OpenAI", "Tax Filing" not "CRA")
- Be specific: "React Debugging" not "Coding", "Trip Planning" not "Travel"
- emoji = single relevant emoji character only
- Return ONLY the JSON array, no markdown, no extra text

EXAMPLES:
Input: [{"id":1,"title":"API keys - OpenAI","domain":"platform.openai.com"},{"id":2,"title":"Gmail - Inbox","domain":"mail.google.com"},{"id":3,"title":"Fix React hydration error - Stack Overflow","domain":"stackoverflow.com"},{"id":4,"title":"YouTube","domain":"youtube.com"}]
Output: [{"id":1,"category":"AI API Setup","emoji":"⚡","intent":"development","confidence":"high"},{"id":2,"category":"Email","emoji":"📧","intent":"work","confidence":"high"},{"id":3,"category":"React Debugging","emoji":"🐛","intent":"development","confidence":"high"},{"id":4,"category":"Video Browsing","emoji":"🎥","intent":"entertainment","confidence":"high"}]

Input: [{"id":5,"title":"Wealthsimple dashboard","domain":"my.wealthsimple.com"},{"id":6,"title":"how much protein per day - Search","domain":"google.com"},{"id":7,"title":"Figma - Design System","domain":"figma.com"}]
Output: [{"id":5,"category":"Investment Monitoring","emoji":"💰","intent":"work","confidence":"high"},{"id":6,"category":"Nutrition Research","emoji":"🥗","intent":"research","confidence":"high"},{"id":7,"category":"UI Design Work","emoji":"🎨","intent":"work","confidence":"high"}]`;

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
     * Stage 3: Generate summaries for each group. Returns a map of results.
     * Awaited by run() so summaries are available before returning to callers.
     * @param {Object} groups - Output of Stage 2.
     * @returns {Promise<Object>} - Map of { groupName -> { summary, nextSteps } }
     */
    async stage3_summarize(groups) {
        console.log('[ThreeStage] Stage 3: Generating group summaries...');
        const summaries = {};

        for (const name of Object.keys(groups)) {
            const group = groups[name];
            if (group.tabs.length < 2) continue; // single-tab groups don't need a summary
            try {
                const result = await localLLMService.generateGroupSummary(name, group.tabs);
                if (result) {
                    summaries[name] = result;
                    console.log(`[ThreeStage] ✅ Summary for "${name}":`, result.summary?.substring(0, 60));
                }
            } catch (error) {
                console.warn(`[ThreeStage] Stage 3 summary failed for "${name}":`, error.message);
            }
        }

        return summaries;
    }

    /**
     * Full pipeline: Stage 1 + 2 + 3.
     * @param {Array} tabs - All open browser tabs.
     * @param {Object} callbacks - { onTabCategorized } (legacy, kept for API compat)
     * @returns {Promise<Object>} - { groups, categorizedTabs, summaries }
     */
    async run(tabs, callbacks = {}) {
        const { onTabCategorized } = callbacks;

        // Stage 1: Categorize each tab
        const categorizedTabs = await this.stage1_categorize(
            tabs,
            (newTabs, completed, total) => onTabCategorized?.(newTabs, completed, total)
        );

        // Stage 2: Group them (instant)
        const groups = this.stage2_group(categorizedTabs);

        // Stage 3: Await summaries so callers receive them in the return value
        const summaries = await this.stage3_summarize(groups);

        return { groups, categorizedTabs, summaries };
    }
}

// Singleton instance
const threeStageLocalService = new ThreeStageLocalService();
export default threeStageLocalService;
