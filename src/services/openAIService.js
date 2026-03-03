import StorageService from './storageService';

const DEFAULT_API_KEY = process.env.OPENAI_API_KEY || '';
const DEFAULT_MODEL = 'gpt-4o-mini';

class OpenAIService {
    constructor() {
        this.apiKey = null;
        this.storage = new StorageService();
    }

    async getApiKey() {
        try {
            const userKey = await this.storage.loadSetting('openai_api_key', null);
            if (userKey && userKey.trim()) {
                return userKey.trim();
            }
        } catch (e) {
            // Fall through to default
        }
        return DEFAULT_API_KEY && !DEFAULT_API_KEY.includes('YOUR_OPENAI_API_KEY')
            ? DEFAULT_API_KEY
            : null;
    }

    async isAvailable() {
        const key = await this.getApiKey();
        return !!key;
    }

    async generate(systemPrompt, userPrompt) {
        const apiKey = await this.getApiKey();
        if (!apiKey) {
            throw new Error('No OpenAI API key available');
        }

        const model = await this.storage.loadSetting('openai_model', DEFAULT_MODEL);

        // Retry wrapper for transient errors
        let lastError;
        for (let attempt = 0; attempt < 3; attempt++) {
            try {
                if (attempt > 0) {
                    console.log(`[AI] OpenAI retry attempt ${attempt + 1}/3...`);
                    await new Promise(r => setTimeout(r, Math.min(2000 * Math.pow(2, attempt - 1), 10000)));
                }

                console.log(`[AI] Requesting OpenAI ${model}...`);

                // 30s timeout via AbortController
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 30000);

                const response = await fetch('https://api.openai.com/v1/chat/completions', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${apiKey}`
                    },
                    body: JSON.stringify({
                        model: model,
                        messages: [
                            { role: 'system', content: systemPrompt },
                            { role: 'user', content: userPrompt }
                        ],
                        temperature: 0.1,
                        response_format: { type: "json_object" }
                    }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);

                if (!response.ok) {
                    const errorBody = await response.text().catch(() => '(no body)');
                    const errorMessage = `OpenAI API Error ${response.status}: ${errorBody.substring(0, 500)}`;

                    // Non-transient errors: fail immediately, don't retry
                    if (response.status === 401 || response.status === 403 || response.status === 404) {
                        throw new Error(errorMessage);
                    }
                    // Quota exhaustion: fail fast
                    if (response.status === 429 && (errorBody.includes('quota') || errorBody.includes('exceeded'))) {
                        console.error('[AI] ❌ OpenAI quota exhausted. Skipping retries.');
                        throw new Error(errorMessage);
                    }
                    // Other errors (429 temp, 500, 503): retryable
                    throw Object.assign(new Error(errorMessage), { retryable: true });
                }

                const data = await response.json();
                const content = data.choices?.[0]?.message?.content;

                if (!content) {
                    throw Object.assign(new Error('Empty response from OpenAI API'), { retryable: true });
                }

                return content;
            } catch (error) {
                lastError = error;

                // AbortController timeout
                if (error.name === 'AbortError') {
                    lastError = new Error('OpenAI request timed out after 30s');
                    lastError.retryable = true;
                }

                // Only retry if explicitly marked retryable or is a network error
                const isRetryable = error.retryable || error.name === 'TypeError' || error.message?.includes('Failed to fetch');
                if (!isRetryable || attempt >= 2) {
                    console.error('[AI] OpenAI error (final):', error.message?.substring(0, 200));
                    throw lastError;
                }
            }
        }
        throw lastError;
    }

    async categorizeTabs(tabs, systemPrompt) {
        const input = tabs.map(t => ({ id: t.id, title: t.title, url: t.url }));
        const userPrompt = JSON.stringify(input);

        const result = await this.generate(systemPrompt, userPrompt);

        try {
            const parsed = JSON.parse(result);
            // OpenAI response_format: json_object might return the array directly or wrapped
            const tabsArray = Array.isArray(parsed) ? parsed : (parsed.tabs || parsed.categories || Object.values(parsed)[0]);

            if (!Array.isArray(tabsArray)) {
                console.warn('[AI] OpenAI returned non-array for tabs, attempting to find array in output');
                // Fallback to regex if nested structure is weird
                const jsonMatch = result.match(/\[.*\]/s);
                if (jsonMatch) return JSON.parse(jsonMatch[0]);
                throw new Error('Could not find tabs array in OpenAI response');
            }

            return tabs.map(tab => {
                const aiData = tabsArray.find(p => p.id === tab.id);
                return aiData ? { ...tab, ...aiData } : tab;
            });
        } catch (e) {
            console.error('Failed to parse OpenAI categorization output:', result);
            throw e;
        }
    }

    async analyzeProject(project, systemPrompt) {
        const input = project.tabs.map(t => ({ title: t.title, url: t.url }));
        const userPrompt = `Project: ${project.title}\nTabs: ${JSON.stringify(input)}`;

        const result = await this.generate(systemPrompt, userPrompt);

        try {
            return JSON.parse(result);
        } catch (e) {
            console.error('Failed to parse OpenAI analysis JSON', result);
            throw e;
        }
    }

    async testConnection(testKey) {
        const key = testKey || await this.getApiKey();
        if (!key) return { success: false, message: 'No API key provided' };

        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${key}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [{ role: 'user', content: 'Say ok' }],
                    max_tokens: 5
                })
            });

            if (response.ok) {
                return { success: true, message: 'Connected successfully' };
            } else {
                const data = await response.json();
                return { success: false, message: data.error?.message || 'Connection failed' };
            }
        } catch (error) {
            return { success: false, message: error.message };
        }
    }
}

export default OpenAIService;
