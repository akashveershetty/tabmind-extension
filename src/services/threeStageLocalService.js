import localLLMService from './localLLMService';
import continuousLearning from './continuousLearning';
import RuleBasedService from './intelligentRuleBasedFallback';


/**
 * Fixed category vocabulary — Gemma 2B is reliable at classification (pick from a list)
 * but unreliable at free-form naming (invents a unique category per tab).
 * Constraining to 10 buckets guarantees Stage 2 groups ~24 tabs into ≤10 groups.
 */
const CATEGORIES = [
    'AI & Development',
    'Work & Productivity',
    'Learning & Research',
    'Finance & Investing',
    'Shopping',
    'Entertainment',
    'Health & Wellness',
    'Travel & Planning',
    'Social & Communication',
    'General',
];

/** Hardcoded emoji per category — never rely on the model for emoji accuracy. */
const CATEGORY_EMOJIS = {
    'AI & Development': '⚡',
    'Work & Productivity': '💼',
    'Learning & Research': '📚',
    'Finance & Investing': '💰',
    'Shopping': '🛍️',
    'Entertainment': '🎬',
    'Health & Wellness': '❤️',
    'Travel & Planning': '✈️',
    'Social & Communication': '💬',
    'General': '📂',
};

/**
 * Categorization system prompt.
 * The model's only job: pick the closest category from CATEGORIES for each tab,
 * AND write a short blurb describing what the user is doing on that tab.
 * The blurb is used as Stage 3 input — richer than raw titles for summarisation.
 */
const BASE_CATEGORIZATION_PROMPT = `Assign each browser tab to the closest category from this list:
AI & Development | Work & Productivity | Learning & Research | Finance & Investing | Shopping | Entertainment | Health & Wellness | Travel & Planning | Social & Communication | General

Also write a "blurb": a 3-6 word phrase describing what the user is DOING on that tab (not what the site is).

Rules:
- category: use EXACTLY the name from the list above (copy verbatim)
- blurb: describe the USER's action, e.g. "checking investment returns" not "Wealthsimple"
- Return a JSON array: [{"id":<n>,"category":"<name>","blurb":"<3-6 word action>"},...]
- No markdown, no extra text

Examples:
Input: [{"id":1,"title":"API keys - OpenAI","domain":"platform.openai.com"},{"id":2,"title":"Gmail - Inbox","domain":"mail.google.com"},{"id":3,"title":"Wealthsimple","domain":"wealthsimple.com"},{"id":4,"title":"Netflix","domain":"netflix.com"}]
Output: [{"id":1,"category":"AI & Development","blurb":"setting up OpenAI API keys"},{"id":2,"category":"Work & Productivity","blurb":"checking email inbox"},{"id":3,"category":"Finance & Investing","blurb":"reviewing investment portfolio"},{"id":4,"category":"Entertainment","blurb":"watching Netflix shows"}]

Input: [{"id":5,"title":"React hydration error","domain":"stackoverflow.com"},{"id":6,"title":"Yoga for beginners","domain":"youtube.com"},{"id":7,"title":"Flights to Tokyo","domain":"expedia.com"}]
Output: [{"id":5,"category":"AI & Development","blurb":"debugging React hydration error"},{"id":6,"category":"Health & Wellness","blurb":"learning beginner yoga"},{"id":7,"category":"Travel & Planning","blurb":"searching flights to Tokyo"}]`;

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
            // Snapback: if model returned something not in our list, use 'General'
            const key = CATEGORIES.includes(tab.category) ? tab.category : 'General';
            if (!groups[key]) {
                groups[key] = {
                    name: key,
                    emoji: CATEGORY_EMOJIS[key] || '📂',
                    tabs: []
                };
            }
            // Stamp the normalised category + emoji back onto each tab
            tab.category = key;
            tab.emoji = CATEGORY_EMOJIS[key] || tab.emoji || '📂';
            groups[key].tabs.push(tab);
        }
        // Sort groups by tab count descending so largest show first
        return Object.fromEntries(
            Object.entries(groups).sort((a, b) => b[1].tabs.length - a[1].tabs.length)
        );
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
