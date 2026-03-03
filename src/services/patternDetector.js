class PatternDetector {
    /**
     * Analyze tabs to detect research patterns
     * @param {Array<Tab>} tabs - Simplified tab objects
     * @returns {PatternAnalysis}
     */
    analyzeTabPattern(tabs) {
        const analysis = {
            isProject: false,
            projectType: null,
            confidence: 0,
            reasoning: [],
            suggestedPrompt: 'SIMPLE'
        };

        if (!tabs || tabs.length === 0) return analysis;

        // Signal 1: Multi-source research (3+ tabs, 2+ unique domains)
        const domains = tabs.map(t => {
            try {
                return new URL(t.url).hostname;
            } catch (e) {
                return '';
            }
        }).filter(Boolean);

        const uniqueDomains = new Set(domains);
        const isMultiSource = tabs.length >= 3 && uniqueDomains.size >= 2;

        if (isMultiSource) {
            analysis.reasoning.push('Multiple sources detected');
            analysis.confidence += 0.3;
        }

        // Signal 2: Domain family clustering (related domains)
        const families = this.groupDomainFamilies(domains);
        const hasRelatedSources = families.some(family => family.count >= 2);

        if (hasRelatedSources) {
            const topFamily = families[0];
            analysis.reasoning.push(`Related domains: ${topFamily.name}`);
            analysis.confidence += 0.4;
            analysis.projectType = topFamily.type; // e.g., "real_estate", "travel"
        }

        // Signal 3: Decision-making tools (calculators, comparisons, vs)
        const hasTools = tabs.some(t => {
            const text = ((t.title || '') + ' ' + (t.url || '')).toLowerCase();
            return text.includes('calculator') ||
                text.includes('compare') ||
                text.includes(' vs ') ||
                text.includes('pricing') ||
                text.includes('cost');
        });

        if (hasTools) {
            analysis.reasoning.push('Decision tools detected');
            analysis.confidence += 0.3;
        }

        // Signal 4: Research indicators (blogs, guides, reviews)
        const hasResearch = tabs.some(t => {
            const text = ((t.title || '') + ' ' + (t.url || '')).toLowerCase();
            return text.includes('guide') ||
                text.includes('how to') ||
                text.includes('review') ||
                text.includes('best') ||
                text.includes('tips');
        });

        if (hasResearch) {
            analysis.reasoning.push('Research content detected');
            analysis.confidence += 0.2;
        }

        // Signal 5: Documentation/notes (Google Docs, Notion, etc.)
        const hasDocumentation = tabs.some(t => {
            let domain = '';
            try { domain = new URL(t.url).hostname; } catch (e) { }

            return domain.includes('docs.google') ||
                domain.includes('notion') ||
                domain.includes('evernote') ||
                domain.includes('onenote');
        });

        if (hasDocumentation) {
            analysis.reasoning.push('Documentation/notes present');
            analysis.confidence += 0.2;
        }

        // Decision: Is this a project?
        analysis.isProject = analysis.confidence >= 0.6;
        analysis.suggestedPrompt = analysis.isProject ? 'GOAL_BASED' : 'SIMPLE';

        return analysis;
    }

    /**
     * Group domains into semantic families
     * @param {Array<string>} domains
     * @returns {Array<{name: string, domains: string[], count: number}>}
     */
    groupDomainFamilies(domains) {
        const families = {
            real_estate: {
                keywords: ['zillow', 'redfin', 'realtor', 'trulia', 'apartments'],
                name: 'Real Estate Research'
            },
            travel: {
                keywords: ['airbnb', 'booking', 'expedia', 'kayak', 'tripadvisor', 'hotels'],
                name: 'Travel Planning'
            },
            shopping: {
                keywords: ['amazon', 'ebay', 'walmart', 'target', 'bestbuy', 'newegg'],
                name: 'Shopping Research'
            },
            job_search: {
                keywords: ['linkedin', 'indeed', 'glassdoor', 'levels.fyi', 'blind'],
                name: 'Job Search'
            },
            learning: {
                keywords: ['coursera', 'udemy', 'youtube', 'khan', 'edx', 'pluralsight'],
                name: 'Learning Project'
            },
            development: {
                keywords: ['github', 'gitlab', 'stackoverflow', 'npm', 'pypi'],
                name: 'Development Work'
            },
            finance: {
                keywords: ['calculator', 'bankrate', 'nerdwallet', 'credit', 'loan', 'mortgage'],
                name: 'Financial Planning'
            },
            health: {
                keywords: ['mayo', 'webmd', 'healthline', 'clinic', 'hospital', 'doctor'],
                name: 'Health Research'
            }
        };

        const results = [];

        for (const [familyKey, family] of Object.entries(families)) {
            const matchingDomains = domains.filter(domain =>
                family.keywords.some(keyword => domain.includes(keyword))
            );

            if (matchingDomains.length > 0) {
                results.push({
                    name: family.name,
                    type: familyKey,
                    domains: matchingDomains,
                    count: matchingDomains.length
                });
            }
        }

        // Sort by count (most matches first)
        return results.sort((a, b) => b.count - a.count);
    }

    /**
     * Get specific context for project type
     * @param {string} projectType
     * @returns {string}
     */
    getProjectContext(projectType) {
        const contexts = {
            real_estate: 'The user appears to be researching property purchases or rentals',
            travel: 'The user appears to be planning a trip',
            shopping: 'The user appears to be researching a purchase decision',
            job_search: 'The user appears to be evaluating job opportunities',
            learning: 'The user appears to be learning a new skill or topic',
            development: 'The user appears to be working on a development project',
            finance: 'The user appears to be making a financial decision',
            health: 'The user appears to be researching health information'
        };

        return contexts[projectType] || 'The user appears to be researching a topic';
    }
}

export default PatternDetector;
