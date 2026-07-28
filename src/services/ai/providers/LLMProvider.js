/**
 * LLMProvider
 * Base interface for all Wren AI model providers (WebLLM, OpenAI, Anthropic, Gemini).
 */
export class LLMProvider {
    /**
     * Check if provider has required keys / hardware support.
     * @returns {Promise<boolean>}
     */
    async isAvailable() {
        return false;
    }

    /**
     * Shared fetch wrapper with exponential backoff for 429 and 5xx errors.
     */
    async fetchWithRetry(url, options = {}, maxRetries = 2, baseDelay = 1000) {
        let attempts = 0;
        while (attempts <= maxRetries) {
            try {
                const response = await fetch(url, options);
                if (response.ok) return response;

                // Do NOT retry client auth or request syntax errors
                if (response.status === 401 || response.status === 403 || response.status === 400) {
                    return response;
                }

                // Retry on Rate Limit (429) or Server Errors (500, 502, 503, 504)
                if ((response.status === 429 || response.status >= 500) && attempts < maxRetries) {
                    attempts++;
                    const retryAfter = response.headers.get('Retry-After');
                    let delay = retryAfter ? parseInt(retryAfter, 10) * 1000 : baseDelay * Math.pow(2, attempts - 1);
                    if (isNaN(delay) || delay <= 0) delay = baseDelay * Math.pow(2, attempts - 1);
                    console.warn(`[${this.name || 'LLMProvider'}] Request returned ${response.status}. Retrying attempt ${attempts}/${maxRetries} after ${delay}ms...`);
                    await new Promise(r => setTimeout(r, delay));
                    continue;
                }
                return response;
            } catch (err) {
                if (err.name === 'AbortError') throw err;
                if (attempts < maxRetries) {
                    attempts++;
                    const delay = baseDelay * Math.pow(2, attempts - 1);
                    console.warn(`[${this.name || 'LLMProvider'}] Network error (${err.message}). Retrying attempt ${attempts}/${maxRetries} after ${delay}ms...`);
                    await new Promise(r => setTimeout(r, delay));
                    continue;
                }
                throw err;
            }
        }
    }

    /**
     * Summarize a single tab context or batch of tabs.
     * @param {Object|Array} tabData
     * @returns {Promise<Object>}
     */
    async summarizeTab(tabData) {
        throw new Error('LLMProvider.summarizeTab must be implemented by subclass.');
    }

    /**
     * Group / refine clusters by user execution intent.
     * @param {Object} cluster - { groupName, tabs, emoji }
     * @param {Object} context - { frequentCategories, frequentDomains }
     * @returns {Promise<Object>} - { groupName, emoji, intent, summary, nextSteps }
     */
    async clusterByIntent(cluster, context) {
        throw new Error('LLMProvider.clusterByIntent must be implemented by subclass.');
    }
}

export default LLMProvider;

