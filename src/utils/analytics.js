import posthog from 'posthog-js';

const POSTHOG_API_KEY = (typeof process !== 'undefined' && process.env && process.env.POSTHOG_API_KEY) || '';
const POSTHOG_HOST = (typeof process !== 'undefined' && process.env && process.env.POSTHOG_HOST) || 'https://us.i.posthog.com';

const isPostHogConfigured = Boolean(POSTHOG_API_KEY && POSTHOG_API_KEY !== 'YOUR_POSTHOG_API_KEY_HERE');

export const initAnalytics = () => {
  if (typeof window !== 'undefined' && isPostHogConfigured) {
    try {
      posthog.init(POSTHOG_API_KEY, {
        api_host: POSTHOG_HOST,
        capture_pageview: false,
        autocapture: false,
        advanced_disable_decide: true,
        disable_session_recording: true,
        persistence: 'localStorage'
      });
    } catch (e) {
      console.warn('[Analytics] PostHog init skipped:', e.message);
    }
  }
};

export const trackEvent = (eventName, properties = {}) => {
  if (!isPostHogConfigured) return;
  try {
    posthog.capture(eventName, properties);
  } catch (error) {
    console.error('Error tracking event', error);
  }
};

export const identifyUser = (distinctId, properties = {}) => {
  if (!isPostHogConfigured) return;
  try {
    posthog.identify(distinctId, properties);
  } catch (error) {
    console.error('Error identifying user', error);
  }
};

export default posthog;
