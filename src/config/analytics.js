// Google Analytics 4 Configuration
// TODO: Replace with your actual values from the Google Analytics Console
export const GA4_CONFIG = {
    MEASUREMENT_ID: 'G-GL77D7GC28',
    API_SECRET: 'YomjqEnbTkyU62cAix-dDw',  // from GA4 Admin > Data Streams > Measurement Protocol API secrets
    DEBUG_MODE: false              // Set to false in production to reduce noise
};

export const GA4_ENDPOINT = `https://www.google-analytics.com/mp/collect?measurement_id=${GA4_CONFIG.MEASUREMENT_ID}&api_secret=${GA4_CONFIG.API_SECRET}`;
export const GA4_DEBUG_ENDPOINT = `https://www.google-analytics.com/debug/mp/collect?measurement_id=${GA4_CONFIG.MEASUREMENT_ID}&api_secret=${GA4_CONFIG.API_SECRET}`;
