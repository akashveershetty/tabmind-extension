import { openDB } from 'idb';

/**
 * ContinuousLearningService
 * Persists user corrections, feedback, and custom instructions in IndexedDB.
 * Provides a prompt-injection layer so the local LLM learns from user behavior over time.
 */

const DB_NAME = 'tabmind-local-learning';
const DB_VERSION = 1;
const STORES = {
    CORRECTIONS: 'corrections',   // User moved tab to different category
    INSTRUCTIONS: 'instructions', // Custom system instructions the user typed
    FEEDBACK: 'feedback'          // Thumbs up/down on group quality
};

class ContinuousLearningService {
    constructor() {
        this._db = null;
    }

    async _getDB() {
        if (this._db) return this._db;
        this._db = await openDB(DB_NAME, DB_VERSION, {
            upgrade(db) {
                if (!db.objectStoreNames.contains(STORES.CORRECTIONS)) {
                    const store = db.createObjectStore(STORES.CORRECTIONS, { keyPath: 'id', autoIncrement: true });
                    store.createIndex('by_domain', 'domain');
                }
                if (!db.objectStoreNames.contains(STORES.INSTRUCTIONS)) {
                    db.createObjectStore(STORES.INSTRUCTIONS, { keyPath: 'id', autoIncrement: true });
                }
                if (!db.objectStoreNames.contains(STORES.FEEDBACK)) {
                    db.createObjectStore(STORES.FEEDBACK, { keyPath: 'id', autoIncrement: true });
                }
            }
        });
        return this._db;
    }

    // ─── CORRECTIONS ─────────────────────────────────────────────────────────

    /**
     * Record that the user moved a tab to a different category.
     * This forms the foundation of few-shot learning.
     */
    async recordCorrection(tab, correctCategory, incorrectCategory = null) {
        const db = await this._getDB();
        let domain = tab.url;
        try { domain = new URL(tab.url).hostname.replace('www.', ''); } catch (e) { /* ignore */ }

        await db.add(STORES.CORRECTIONS, {
            domain,
            title: tab.title?.substring(0, 100),
            correctCategory,
            incorrectCategory,
            timestamp: Date.now()
        });
        console.log(`[Learning] Correction recorded: "${domain}" → "${correctCategory}"`);
    }

    /**
     * Get recent corrections formatted as few-shot examples for the system prompt.
     * @param {number} limit - Maximum examples to inject.
     * @returns {string} - Formatted few-shot examples text.
     */
    async getCorrectionExamples(limit = 15) {
        const db = await this._getDB();
        const all = await db.getAll(STORES.CORRECTIONS);
        // Get most recent, deduplicated by domain
        const seen = new Set();
        const recent = all
            .sort((a, b) => b.timestamp - a.timestamp)
            .filter(c => {
                if (seen.has(c.domain)) return false;
                seen.add(c.domain);
                return true;
            })
            .slice(0, limit);

        if (recent.length === 0) return '';

        return '\n\n## User Preferences (Follow STRICTLY):\n' +
            recent.map(c => `- "${c.domain}" → Category: "${c.correctCategory}"`).join('\n');
    }

    // ─── CUSTOM INSTRUCTIONS ──────────────────────────────────────────────────

    /**
     * Save or replace the user's custom categorization instructions.
     */
    async saveCustomInstructions(text) {
        const db = await this._getDB();
        // Only keep one record (active instructions)
        const tx = db.transaction(STORES.INSTRUCTIONS, 'readwrite');
        await tx.store.clear();
        if (text && text.trim()) {
            await tx.store.add({ text: text.trim(), timestamp: Date.now() });
        }
        await tx.done;
        console.log('[Learning] Custom instructions saved.');
    }

    /**
     * Retrieve the user's saved custom instructions.
     * @returns {string} - The instructions text, or empty string if none.
     */
    async getCustomInstructions() {
        const db = await this._getDB();
        const all = await db.getAll(STORES.INSTRUCTIONS);
        return all.length > 0 ? all[0].text : '';
    }

    // ─── FEEDBACK ─────────────────────────────────────────────────────────────

    /**
     * Record thumbs-up or thumbs-down feedback on a group.
     */
    async recordFeedback(groupName, isPositive, comment = '') {
        const db = await this._getDB();
        await db.add(STORES.FEEDBACK, {
            groupName,
            isPositive,
            comment,
            timestamp: Date.now()
        });
    }

    /**
     * Get negative feedback as prompt warnings to avoid.
     * @returns {string} - Formatted feedback warnings for the prompt.
     */
    async getNegativeFeedbackExamples(limit = 5) {
        const db = await this._getDB();
        const all = await db.getAll(STORES.FEEDBACK);
        const negativeWithComments = all
            .filter(f => !f.isPositive && f.comment?.trim())
            .sort((a, b) => b.timestamp - a.timestamp)
            .slice(0, limit);

        if (negativeWithComments.length === 0) return '';

        return '\n\n## Avoid These Grouping Patterns (User complained):\n' +
            negativeWithComments.map(f => `- "${f.comment}"`).join('\n');
    }

    // ─── PROMPT BUILDER ───────────────────────────────────────────────────────

    /**
     * Build the complete system prompt by merging the base prompt with
     * custom instructions and learned feedback/corrections.
     * This is the core of the continuous learning system.
     * @param {string} basePrompt - The static base categorization prompt.
     * @returns {Promise<string>} - The fully enriched system prompt.
     */
    async buildEnrichedPrompt(basePrompt) {
        // Gemma 2B has a 4096-token context window (~3000 chars safe budget).
        // Tab data takes ~200 chars, base prompt ~300 chars → max ~400 chars for enrichment.
        const MAX_ENRICHMENT_CHARS = 400;

        const [customInstructions, correctionExamples, negativeFeedback] = await Promise.all([
            this.getCustomInstructions(),
            this.getCorrectionExamples(3),   // Only top-3 corrections (was 15)
            this.getNegativeFeedbackExamples(2) // Only top-2 complaints (was 5)
        ]);

        let enrichment = '';

        if (customInstructions) {
            const snippet = customInstructions.substring(0, 150);
            enrichment += `\nInstructions: ${snippet}`;
        }
        if (correctionExamples) {
            enrichment += correctionExamples;
        }
        if (negativeFeedback) {
            enrichment += negativeFeedback;
        }

        // Hard cap — truncate at the last complete line so we never send a broken half-rule
        if (enrichment.length > MAX_ENRICHMENT_CHARS) {
            const cutoff = enrichment.lastIndexOf('\n', MAX_ENRICHMENT_CHARS);
            enrichment = cutoff > 0 ? enrichment.substring(0, cutoff) : enrichment.substring(0, MAX_ENRICHMENT_CHARS);
        }

        return basePrompt + enrichment;
    }


    // ─── STATS ────────────────────────────────────────────────────────────────

    /**
     * Get learning statistics for the Settings UI display.
     */
    async getStats() {
        const db = await this._getDB();
        const [corrections, feedback] = await Promise.all([
            db.count(STORES.CORRECTIONS),
            db.count(STORES.FEEDBACK)
        ]);
        const instructions = await this.getCustomInstructions();
        return {
            correctionsCount: corrections,
            feedbackCount: feedback,
            hasCustomInstructions: !!instructions,
            customInstructionsPreview: instructions ? instructions.substring(0, 100) : null
        };
    }

    /**
     * Clear all learning data (reset).
     */
    async clearAll() {
        const db = await this._getDB();
        await Promise.all([
            db.clear(STORES.CORRECTIONS),
            db.clear(STORES.INSTRUCTIONS),
            db.clear(STORES.FEEDBACK)
        ]);
        console.log('[Learning] All local learning data cleared.');
    }
}

// Singleton instance
const continuousLearning = new ContinuousLearningService();
export default continuousLearning;
