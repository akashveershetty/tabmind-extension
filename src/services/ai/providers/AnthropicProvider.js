import LLMProvider from './LLMProvider';

export class AnthropicProvider extends LLMProvider {
    constructor() {
        super();
        this.name = 'Anthropic (Claude 3.5 Haiku)';
    }

    async getApiKey() {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            const data = await chrome.storage.local.get('anthropic_api_key');
            if (data.anthropic_api_key?.trim()) return data.anthropic_api_key.trim();
        }
        return process.env.ANTHROPIC_API_KEY || null;
    }

    async isAvailable() {
        const key = await this.getApiKey();
        return !!key;
    }

    async clusterByIntent(cluster, context) {
        const apiKey = await this.getApiKey();
        if (!apiKey) throw new Error('Anthropic Claude API Key is missing. Please add it in Settings.');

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
Output ONLY valid JSON with no markdown wrapping or preamble:
{
  "groupName": "concise 2-4 word task intent title",
  "emoji": "single emoji",
  "intent": "1 sentence intent description",
  "summary": "2 sentence summary of active context",
  "nextSteps": ["step 1", "step 2"]
}`;

        const userPrompt = JSON.stringify({
            currentGroupName: cluster.groupName,
            tabs: tabsData
        });

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000);

        const response = await this.fetchWithRetry('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01',
                'dangerously-allow-browser': 'true'
            },
            body: JSON.stringify({
                model: 'claude-3-5-haiku-20241022',
                max_tokens: 300,
                system: systemPrompt,
                messages: [
                    { role: 'user', content: userPrompt }
                ]
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            const errText = await response.text();
            let msg = `Anthropic API Error (${response.status})`;
            try {
                const parsed = JSON.parse(errText);
                if (parsed.error?.message) msg += `: ${parsed.error.message}`;
            } catch (e) {
                msg += `: ${errText.substring(0, 150)}`;
            }
            throw new Error(msg);
        }

        const data = await response.json();
        const textContent = data.content?.[0]?.text;
        const cleanJson = textContent.replace(/```json/g, '').replace(/```/g, '').trim();
        const parsed = JSON.parse(cleanJson);
        return {
            ...parsed,
            provider: this.name
        };
    }
}

export default AnthropicProvider;
