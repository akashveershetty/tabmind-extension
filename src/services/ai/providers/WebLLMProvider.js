import LLMProvider from './LLMProvider';
import localLLMService from '../../localLLMService';

export class WebLLMProvider extends LLMProvider {
    constructor() {
        super();
        this.name = 'Local WebGPU (Gemma 2B)';
        this.localLLM = localLLMService;
    }

    async isAvailable() {
        return localLLMService.isWebGPUSupported();
    }

    async clusterByIntent(cluster, context) {
        if (!this.localLLM.isReady) {
            await this.localLLM.initialize();
        }
        const res = await this.localLLM.refineCluster(cluster, context);
        return {
            ...res,
            provider: this.name
        };
    }
}

export default WebLLMProvider;
