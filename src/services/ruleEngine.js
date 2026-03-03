import memoryService from './memoryService';

const DOMAIN_RULES = [
    { match: "github.com", category: "Development" },
    { match: "stackoverflow.com", category: "Development" },
    { match: "chrome://extensions", category: "Extension Development" },
    { match: "developer.chrome.com", category: "Extension Development" },
    { match: "analytics.google.com", category: "Analytics" },
    { match: "docs.google.com", category: "Work Docs" },
    { match: "youtube.com", category: "Entertainment" },
    { match: "netflix.com", category: "Entertainment" },
    { match: "amazon.", category: "Shopping" },
    { match: "localhost", category: "Development" }
];

class RuleEngine {
    constructor() {
        this.memory = memoryService;
    }

    async getCategory(tab) {
        if (!this.memory.isLoaded) await this.memory.load();

        let domain = '';
        try {
            domain = new URL(tab.url).hostname.replace('www.', '');
        } catch (e) { return null; }

        // 1. Check user memory overrides first (highest priority)
        const memoryOverride = this.memory.getCategoryForDomain(domain);
        if (memoryOverride) {
            return {
                category: memoryOverride,
                source: "rule_memory",
                confidence: 0.95
            };
        }

        // 2. Check hardcoded deterministic rules
        for (const rule of DOMAIN_RULES) {
            if (tab.url.includes(rule.match)) {
                return {
                    category: rule.category,
                    source: "rule_deterministic",
                    confidence: 0.9
                };
            }
        }

        return null; // Fallback to embeddings if no rule hits
    }
}

export default new RuleEngine();
