import posthog from 'posthog-js';

const POSTHOG_API_KEY = process.env.POSTHOG_API_KEY || 'YOUR_POSTHOG_API_KEY_HERE';
const POSTHOG_HOST = process.env.POSTHOG_HOST || 'https://us.i.posthog.com';

export const initAnalytics = () => {
  if (typeof window !== 'undefined') {
    posthog.init(POSTHOG_API_KEY, {
      api_host: POSTHOG_HOST,
      // Default configurations for single page extensions
      capture_pageview: false, // In extensions, you might want to manually track views
      autocapture: true,
      // In chrome extensions it's safer to avoid using cookies for session tracking
      persistence: 'localStorage+cookie'
    });
  }
};

export const trackEvent = (eventName, properties = {}) => {
  try {
    posthog.capture(eventName, properties);
  } catch (error) {
    console.error('Error tracking event', error);
  }
};

export const identifyUser = (distinctId, properties = {}) => {
  try {
    posthog.identify(distinctId, properties);
  } catch (error) {
    console.error('Error identifying user', error);
  }
};

export default posthog;
