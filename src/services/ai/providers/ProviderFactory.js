import WebLLMProvider from './WebLLMProvider';
import OpenAIProvider from './OpenAIProvider';
import AnthropicProvider from './AnthropicProvider';
import GeminiProvider from './GeminiProvider';

export class ProviderFactory {
    static async getActiveProvider() {
        let providerSetting = 'auto';
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            const data = await chrome.storage.local.get('ai_provider');
            if (data.ai_provider) providerSetting = data.ai_provider;
        }

        const webLLM = new WebLLMProvider();
        const openAI = new OpenAIProvider();
        const anthropic = new AnthropicProvider();
        const gemini = new GeminiProvider();

        if (providerSetting === 'openai') {
            if (await openAI.isAvailable()) return openAI;
            throw new Error('OpenAI provider selected, but no valid API Key was found in Settings.');
        }
        if (providerSetting === 'claude') {
            if (await anthropic.isAvailable()) return anthropic;
            throw new Error('Anthropic Claude provider selected, but no valid API Key was found in Settings.');
        }
        if (providerSetting === 'gemini') {
            if (await gemini.isAvailable()) return gemini;
            throw new Error('Google Gemini provider selected, but no valid API Key was found in Settings.');
        }
        if (providerSetting === 'local') {
            return webLLM;
        }

        // 'auto' mode: check local WebGPU first if supported, then cloud providers
        if (await webLLM.isAvailable()) return webLLM;
        if (await openAI.isAvailable()) return openAI;
        if (await anthropic.isAvailable()) return anthropic;
        if (await gemini.isAvailable()) return gemini;

        // Fall back to WebLLM provider by default
        return webLLM;
    }
}

export default ProviderFactory;
