// Google Analytics 4 Configuration — TabMind Local AI
export const GA4_CONFIG = {
    MEASUREMENT_ID: 'G-9D7TFBFF8C',
    API_SECRET: 'sFIcg5DYS6SuybAD0QLiXQ',
    DEBUG_MODE: false
};

export const GA4_ENDPOINT = `https://www.google-analytics.com/mp/collect?measurement_id=${GA4_CONFIG.MEASUREMENT_ID}&api_secret=${GA4_CONFIG.API_SECRET}`;
export const GA4_DEBUG_ENDPOINT = `https://www.google-analytics.com/debug/mp/collect?measurement_id=${GA4_CONFIG.MEASUREMENT_ID}&api_secret=${GA4_CONFIG.API_SECRET}`;
