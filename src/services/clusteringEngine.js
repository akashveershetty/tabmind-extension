class ClusteringEngine {
    generateId() {
        return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2);
    }

    clusterTabs(tabs) {
        const clusters = {};

        for (const tab of tabs) {
            const category = tab.category || "Uncategorized";
            if (!clusters[category]) {
                clusters[category] = [];
            }
            clusters[category].push(tab);
        }

        return Object.entries(clusters).map(([category, groupTabs]) => ({
            id: this.generateId(),
            baseCategory: category,
            tabs: groupTabs
        }));
    }
}

export default new ClusteringEngine();
