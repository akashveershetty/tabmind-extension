import LLMProvider from './LLMProvider';

export class GeminiProvider extends LLMProvider {
    constructor() {
        super();
        this.name = 'Google Gemini (Gemini 2.0 Flash)';
    }

    async getApiKey() {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            const data = await chrome.storage.local.get('gemini_api_key');
            if (data.gemini_api_key?.trim()) return data.gemini_api_key.trim();
        }
        return process.env.GEMINI_API_KEY || null;
    }

    async isAvailable() {
        const key = await this.getApiKey();
        return !!key;
    }

    async clusterByIntent(cluster, context) {
        const apiKey = await this.getApiKey();
        if (!apiKey) throw new Error('Google Gemini API Key is missing. Please add it in Settings.');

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

        const systemPrompt = `You are Wren AI, a context recovery engine. Infer active work intent for this group of browser tabs.
Return JSON object:
{
  "groupName": "2-4 word task intent title",
  "emoji": "single emoji",
  "intent": "1 sentence intent description",
  "summary": "2 sentence summary of active context",
  "nextSteps": ["step 1", "step 2"]
}`;

        const userPrompt = JSON.stringify({
            currentGroupName: cluster.groupName,
            tabs: tabsData
        });

        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000);

        const response = await this.fetchWithRetry(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                contents: [{
                    parts: [{ text: `${systemPrompt}\n\n${userPrompt}` }]
                }],
                generationConfig: {
                    responseMimeType: "application/json",
                    temperature: 0.2
                }
            }),
            signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (!response.ok) {
            const errText = await response.text();
            let msg = `Gemini API Error (${response.status})`;
            try {
                const parsed = JSON.parse(errText);
                if (parsed.error?.message) msg += `: ${parsed.error.message}`;
            } catch (e) {
                msg += `: ${errText.substring(0, 150)}`;
            }
            throw new Error(msg);
        }

        const data = await response.json();
        const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text;
        const parsed = JSON.parse(rawText);
        return {
            ...parsed,
            provider: this.name
        };
    }
}

export default GeminiProvider;
