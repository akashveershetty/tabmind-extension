import StorageService from './storageService';

const DEFAULT_CONFIG_URL = 'https://raw.githubusercontent.com/akashveershetty/tabmind-extension/main/config/prompts.json'; // Placeholder URL
const CACHE_DURATION = 60 * 60 * 1000; // 1 hour

class ConfigService {
    constructor() {
        this.storage = new StorageService();
    }

    async getPrompts() {
        // 1. Check local cache
        const cache = await this.storage.loadSetting('prompt_config_cache');
        if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
            console.log('Using cached prompts');
            return cache.data;
        }

        // 2. Fetch from remote
        try {
            const configUrl = await this.storage.loadSetting('remote_config_url', DEFAULT_CONFIG_URL);
            console.log(`Fetching prompts from ${configUrl}...`);

            // 5s timeout to prevent UI hang on slow/unreachable remote config
            const controller = new AbortController();
            const timeoutId = setTimeout(() => controller.abort(), 5000);

            const response = await fetch(configUrl, { signal: controller.signal });
            clearTimeout(timeoutId);

            if (!response.ok) throw new Error('Network response was not ok');

            const data = await response.json();

            // Validate structure (basic check)
            if (!data.categorizationPrompt || !data.analysisPrompt) {
                console.warn('Invalid config format, using defaults');
                return null; // Fallback to defaults
            }

            // 3. Update cache
            await this.storage.saveSetting('prompt_config_cache', {
                timestamp: Date.now(),
                data: data
            });

            return data;
        } catch (error) {
            console.log('Remote prompts not found (using defaults):', error.message);
            // Return cached data even if expired if fetch fails? 
            // For now, return null to trigger default fallback
            if (cache) {
                console.log('Returning expired cache due to fetch failure');
                return cache.data;
            }
            return null;
        }
    }

    async setRemoteUrl(url) {
        await this.storage.saveSetting('remote_config_url', url);
        // Invalidate cache
        await this.storage.saveSetting('prompt_config_cache', null);
    }

    async getRemoteUrl() {
        return await this.storage.loadSetting('remote_config_url', DEFAULT_CONFIG_URL);
    }

    async clearCache() {
        await this.storage.saveSetting('prompt_config_cache', null);
    }
}

export default ConfigService;
