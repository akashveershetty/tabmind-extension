import { useState, useCallback, useRef } from 'react';
import RuleBasedService from '../services/intelligentRuleBasedFallback';
import analytics from '../services/analyticsService';

export function useTabCategorization(apiKey) {
    const [categorizedTabs, setCategorizedTabs] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    // Progress state: { stage: 1|2|3|4, current: number, total: number, currentTab: object, groupCount: number }
    const [progress, setProgress] = useState({ stage: 0, current: 0, total: 0 });
    const [insights, setInsights] = useState(null); // Overall project insights

    const aiServiceRef = useRef(null);
    const ruleBasedServiceRef = useRef(new RuleBasedService());
    const insightsRef = useRef(null); // Track insights via ref to avoid stale closures

    const categorizeTabs = useCallback(async (tabs) => {
        if (!tabs || tabs.length === 0) return;

        setIsLoading(true);
        // Stage 2: Understanding (Analysis) - Skipped Stage 1 (Draft/Scan)
        setProgress({ stage: 2, current: 0, total: tabs.length });
        setInsights(null);
        insightsRef.current = null;

        // Skip Draft Mode/Rule-based pre-categorization as per user request
        setCategorizedTabs(tabs);

        // Step 2: Initialize AI service (lazy-loaded for code-splitting)
        if (!aiServiceRef.current) {
            const { default: aiService } = await import('../services/aiService');
            aiServiceRef.current = aiService; // singleton — never call new AIService()
        }



        try {
            const finalResults = await aiServiceRef.current.categorizeMultipleTabs(tabs);

            // Track successful categorization
            analytics.track('categorization_complete', {
                provider: finalResults[0]?.source || 'rule-based',
                tabCount: tabs.length,
                status: 'success'
            });

            // Set final state
            setCategorizedTabs(finalResults);

            // Stage 3: Grouping
            const uniqueCategories = new Set(finalResults.map(t => t.category)).size;
            setProgress({
                stage: 3,
                current: tabs.length,
                total: tabs.length,
                groupCount: uniqueCategories
            });

            await new Promise(resolve => setTimeout(resolve, 2000));

            // Stage 4: Finishing
            setProgress({
                stage: 4,
                current: tabs.length,
                total: tabs.length,
                groupCount: uniqueCategories
            });

            await new Promise(resolve => setTimeout(resolve, 1000));

            return finalResults;

        } catch (error) {
            console.error('[TabMind] Categorization failed:', error);

            // Fallback: Use improved Rule-Based Engine (Domain Clustering)
            if (ruleBasedServiceRef.current) {
                console.log('[TabMind] Falling back to Rule-Based Categorization...');

                // Track fallback usage
                analytics.track('categorization_complete', {
                    provider: 'fallback_rule_based',
                    tabCount: tabs.length,
                    status: 'fallback',
                    error: error.message
                });

                try {
                    return ruleBasedServiceRef.current.categorizeMultipleTabs(tabs);
                } catch (fallbackError) {
                    console.error('[TabMind] Fallback failed:', fallbackError);
                    return tabs;
                }
            }
            return tabs; // Last resort fallback
        } finally {
            setIsLoading(false);
            setProgress({ stage: 0, current: 0, total: 0 });
        }
    }, []); // Removed stale `insights` dependency

    const recategorize = useCallback(async () => {
        // Re-fetch fresh tabs from Chrome to avoid re-processing stale AI-enriched data
        try {
            const freshTabs = await chrome.tabs.query({ currentWindow: true });
            if (freshTabs.length > 0) {
                await categorizeTabs(freshTabs);
            }
        } catch (e) {
            // Fallback: re-run with current tabs if chrome API fails
            if (categorizedTabs.length > 0) {
                await categorizeTabs(categorizedTabs);
            }
        }
    }, [categorizedTabs, categorizeTabs]);

    return {
        categorizedTabs,
        isLoading,
        progress,
        insights,
        categorizeTabs,
        recategorize
    };
}
