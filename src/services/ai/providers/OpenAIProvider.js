import LLMProvider from './LLMProvider';

export class OpenAIProvider extends LLMProvider {
    constructor() {
        super();
        this.name = 'OpenAI (GPT-4o-mini)';
    }

    async getApiKey() {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            const data = await chrome.storage.local.get('openai_api_key');
            if (data.openai_api_key?.trim()) return data.openai_api_key.trim();
        }
        return process.env.OPENAI_API_KEY || null;
    }

    async isAvailable() {
        const key = await this.getApiKey();
        return !!key;
    }

    async clusterByIntent(cluster, context) {
        const apiKey = await this.getApiKey();
        if (!apiKey) throw new Error('OpenAI API Key is missing. Please add it in Settings.');

        const tabsData = cluster.tabs.map(t => {
            let cleanUrl = t.url || '';
            try {
                const u = new URL(cleanUrl);
                cleanUrl = `${u.origin}${u.pathname}`;
            } catch (e) {}
            return {
                title: t.title?.substring(0, 80) || '',
                url: cleanUrl
            };
        });

        const systemPrompt = `You are Wren AI, a context recovery engine. Infer the active work intent for this group of browser tabs.
Return JSON with keys:
- "groupName": concise 2-4 word task intent title (e.g. "Debugging Vite Build Error")
- "emoji": single relevant emoji
- "intent": 1 sentence describing why the user opened these tabs
- "summary": 2 sentence summary of active work context
- "nextSteps": list of 2 actionable next steps`;

        const userPrompt = JSON.stringify({
            currentGroupName: cluster.groupName,
            tabs: tabsData
        });

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000);

        const response = await this.fetchWithRetry('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${apiKey}`
            },
            body: JSON.stringify({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.2,
                response_format: { type: 'json_object' }
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            const errText = await response.text();
            let msg = `OpenAI API Error (${response.status})`;
            try {
                const parsed = JSON.parse(errText);
                if (parsed.error?.message) msg += `: ${parsed.error.message}`;
            } catch (e) {
                msg += `: ${errText.substring(0, 150)}`;
            }
            throw new Error(msg);
        }

        const data = await response.json();
        const rawContent = data.choices?.[0]?.message?.content;
        const parsed = JSON.parse(rawContent);
        return {
            ...parsed,
            provider: this.name
        };
    }
}

export default OpenAIProvider;
