import { GA4_CONFIG, GA4_ENDPOINT, GA4_DEBUG_ENDPOINT } from '../config/analytics';

/**
 * AnalyticsService - Google Analytics 4 via Measurement Protocol
 * Privacy-first: No PII, Anonymized Client ID, No IP storage
 */
class AnalyticsService {
    constructor() {
        this.queue = [];
        this.clientId = null;
        this.sessionId = null;
        this.isInitialized = false;
        this.flushInterval = null;
    }

    async init() {
        if (this.isInitialized) return;

        try {
            // 1. Get or Generate Client ID (Anonymized User ID)
            const result = await chrome.storage.local.get(['ga4_client_id', 'ga4_session_id', 'ga4_session_timestamp']);

            if (result.ga4_client_id) {
                this.clientId = result.ga4_client_id;
            } else {
                this.clientId = self.crypto.randomUUID();
                await chrome.storage.local.set({ ga4_client_id: this.clientId });
            }

            // 2. Manage Session (Expires after 30 mins of inactivity)
            const now = Date.now();
            if (result.ga4_session_id && result.ga4_session_timestamp && (now - result.ga4_session_timestamp < 30 * 60 * 1000)) {
                this.sessionId = result.ga4_session_id;
            } else {
                this.sessionId = (now).toString(); // Simple timestamp-based session ID
                await chrome.storage.local.set({ ga4_session_id: this.sessionId });
            }

            // Update timestamp on activity
            await chrome.storage.local.set({ ga4_session_timestamp: now });

            this.isInitialized = true;

            // Flush queued events every 30 seconds
            this.flushInterval = setInterval(() => this.flush(), 30000);

            // Flush any queued events
            if (this.queue.length > 0) {
                this.flush();
            }
        } catch (e) {
            console.error('[Analytics] Init failed', e);
        }
    }

    /**
     * Track a specific event
     * @param {string} eventName - e.g., 'click_reanalyze', 'app_install'
     * @param {object} params - e.g., { project_size: 5 }
     */
    async track(eventName, params = {}) {
        try {
            if (!this.isInitialized) await this.init();

            // Refresh session timestamp
            await chrome.storage.local.set({ ga4_session_timestamp: Date.now() });

            const event = {
                name: eventName,
                params: {
                    ...params,
                    session_id: this.sessionId,
                    engagement_time_msec: 100 // Default engagement
                }
            };

            this.queue.push(event);

            // Auto-flush if queue gets large
            if (this.queue.length >= 5) {
                this.flush();
            }
        } catch (e) {
            console.warn('[Analytics] Track failed', e);
        }
    }

    /**
     * Send buffered events to GA4
     */
    async flush() {
        if (this.queue.length === 0) return;

        // If config is missing, just log/clear queue (dev mode safety)
        if (GA4_CONFIG.MEASUREMENT_ID === 'G-XXXXXXXXXX') {
            if (GA4_CONFIG.DEBUG_MODE) {
                console.log('[Analytics] Config missing (Placeholder mode). Drops events:', this.queue);
            }
            this.queue = [];
            return;
        }

        const eventsToSend = [...this.queue];
        this.queue = [];

        try {
            const body = JSON.stringify({
                client_id: this.clientId,
                events: eventsToSend
            });

            const endpoint = GA4_CONFIG.DEBUG_MODE ? GA4_DEBUG_ENDPOINT : GA4_ENDPOINT;

            // Fire and forget
            fetch(endpoint, {
                method: 'POST',
                body: body
            }).catch(err => {
                if (GA4_CONFIG.DEBUG_MODE) console.warn('[Analytics] Send failed:', err);
            });

        } catch (e) {
            console.error('[Analytics] Error flushing:', e);
        }
    }
}

// Singleton instance
const analytics = new AnalyticsService();
export default analytics;
