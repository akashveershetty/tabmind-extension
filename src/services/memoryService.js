import StorageService from './storageService';

class MemoryService {
    constructor() {
        this.storage = new StorageService();
        this.memory = {
            categories: {},
            domainOverrides: {},
            userCorrections: []
        };
        this.isLoaded = false;
    }

    async load() {
        const data = await this.storage.loadSetting('ai_memory', null);
        if (data) {
            this.memory = { ...this.memory, ...data };
        }
        this.isLoaded = true;
        return this.memory;
    }

    async save() {
        await this.storage.saveSetting('ai_memory', this.memory);
    }

    getTopCategories(limit = 5) {
        return Object.entries(this.memory.categories)
            .sort((a, b) => b[1].frequency - a[1].frequency)
            .slice(0, limit)
            .map(([name, data]) => ({ name, ...data }));
    }

    getTopDomains(limit = 10) {
        const domainCounts = {};
        for (const cat of Object.values(this.memory.categories)) {
            for (const domain of (cat.domains || [])) {
                domainCounts[domain] = (domainCounts[domain] || 0) + cat.frequency;
            }
        }
        return Object.entries(domainCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, limit)
            .map(([domain]) => domain);
    }

    getCategoryForDomain(domain) {
        return this.memory.domainOverrides[domain] || null;
    }

    async learnFromCorrection(oldCategory, newCategory, tabs) {
        if (!this.isLoaded) await this.load();

        if (!this.memory.categories[newCategory]) {
            this.memory.categories[newCategory] = {
                frequency: 0,
                domains: [],
                keywords: [],
                lastUsed: Date.now()
            };
        }

        const catData = this.memory.categories[newCategory];

        for (const tab of tabs) {
            try {
                const url = new URL(tab.url);
                const domain = url.hostname.replace('www.', '');
                if (domain) {
                    if (!catData.domains.includes(domain)) {
                        catData.domains.push(domain);
                    }
                    this.memory.domainOverrides[domain] = newCategory;
                }
            } catch (e) { }
        }

        catData.frequency += 1;
        catData.lastUsed = Date.now();

        this.memory.userCorrections.push({
            from: oldCategory,
            to: newCategory,
            domains: tabs.map(t => {
                try { return new URL(t.url).hostname.replace('www.', ''); } catch (e) { return ''; }
            }).filter(Boolean),
            timestamp: Date.now()
        });

        if (this.memory.userCorrections.length > 100) {
            this.memory.userCorrections.shift();
        }

        await this.save();
    }
}

export default new MemoryService();
