import { openDB } from 'idb';

const DB_NAME = 'tabmind-cache';
const STORE_NAME = 'categorization_cache';
const DB_VERSION = 2; // V2 schema

class CacheService {
    constructor() {
        this.dbPromise = this.initDB();
    }

    async initDB() {
        return openDB(DB_NAME, DB_VERSION, {
            upgrade(db, oldVersion, newVersion, transaction) {
                if (oldVersion < 1) {
                    const store = db.createObjectStore(STORE_NAME, { keyPath: 'url_key' });
                    store.createIndex('timestamp', 'timestamp');
                }
                // V2 migration (if needed) - schema is flexible so we just ensure store exists
                if (oldVersion < 2 && !db.objectStoreNames.contains(STORE_NAME)) {
                    // Should already exist if v1 existed, but safety check
                    db.createObjectStore(STORE_NAME, { keyPath: 'url_key' });
                }
            },
        });
    }

    /**
     * Generate a cache key from URL
     * Strategies:
     * 1. Ignore query params for most sites (except specific ones like YouTube)
     * 2. Keep domain + first path segment for context
     */
    getCacheKey(url) {
        try {
            const urlObj = new URL(url);
            const host = urlObj.hostname;

            // For specific sites, we might want full URL
            if (host.includes('youtube.com') && urlObj.searchParams.has('v')) {
                return `youtube.com/watch?v=${urlObj.searchParams.get('v')}`;
            }

            // Default: Domain + Path (stripped of query/hash)
            // zillow.com/homedetails/123... -> zillow.com/homedetails/123...
            // We categorize specific pages, so full path is usually better than just domain
            // But we strip query params to avoid cache misses on session IDs
            return `${host}${urlObj.pathname}`.replace(/\/$/, '');
        } catch (e) {
            return url;
        }
    }

    /**
     * Retrieve cached category
     * @param {string} url 
     * @returns {Promise<any|null>}
     */
    async getCategory(url) {
        const db = await this.dbPromise;
        const key = this.getCacheKey(url);
        const result = await db.get(STORE_NAME, key);

        if (!result) return null;

        // Check TTL (30 days)
        const TTL = 30 * 24 * 60 * 60 * 1000;
        if (Date.now() - result.timestamp > TTL) {
            await db.delete(STORE_NAME, key);
            return null;
        }

        return result;
    }

    /**
     * Save categorized tab
     * @param {object} data - { url, category, emoji, summary, next_steps, confidence }
     */
    async saveCategory(data) {
        const db = await this.dbPromise;
        const key = this.getCacheKey(data.url);

        await db.put(STORE_NAME, {
            url_key: key,
            original_url: data.url,
            category: data.category,
            emoji: data.emoji,
            summary: data.summary,
            next_steps: data.next_steps,
            intent: data.intent,
            isTransient: data.isTransient,
            confidence: data.confidence,
            timestamp: Date.now(),
            version: DB_VERSION
        });
    }

    /**
     * Batch save
     * @param {Array} items 
     */
    async saveBatch(items) {
        const db = await this.dbPromise;
        const tx = db.transaction(STORE_NAME, 'readwrite');
        const store = tx.objectStore(STORE_NAME);

        await Promise.all(items.map(item => {
            const key = this.getCacheKey(item.url);
            return store.put({
                url_key: key,
                original_url: item.url,
                category: item.category,
                emoji: item.emoji,
                summary: item.summary,
                next_steps: item.next_steps,
                intent: item.intent,
                isTransient: item.isTransient,
                confidence: item.confidence,
                timestamp: Date.now(),
                version: DB_VERSION
            });
        }));

        await tx.done;
    }

    /**
     * Invalidate cache for a specific URL
     */
    async invalidate(url) {
        const db = await this.dbPromise;
        const key = this.getCacheKey(url);
        await db.delete(STORE_NAME, key);
    }

    /**
     * Clear all cache
     */
    async clearAll() {
        const db = await this.dbPromise;
        await db.clear(STORE_NAME);
    }
}

export default CacheService;
