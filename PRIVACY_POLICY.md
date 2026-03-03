# Privacy Policy for TabMind

**Last Updated:** February 10, 2026

## Introduction
TabMind ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, and safeguard your information when you use our Chrome Extension.

## Data Collection & Usage

### 1. Tab Data (Local Processing)
TabMind operates primarily on your device. When you organize tabs:
- **Tab URLs and Titles** are analyzed locally or sent to our AI providers (Google Gemini or OpenAI) solely for the purpose of categorization.
- We do **not** store your browsing history on our servers.
- AI Analysis is performed ephemerally; data sent to AI models is not used to train their models (via our API configuration).
- Categorized projects are stored locally in your browser's storage (`IndexedDB` / `chrome.storage`).

### 2. User Feedback
If you submit feedback via our integrated form:
- We collect your **Project Name**, **Comments**, and **Satisfaction Rating**.
- **Email Address** is optional and collected only if you choose to provide it for follow-up.
- This data is stored securely in Google Forms/Sheets.

### 3. Analytics (Anonymous)
We use **Google Analytics 4** to understand how the extension is used and improve its performance. We collect **aggregated, anonymous** telemetry data, including:
- **Feature Usage:** How often features like "Re-analyze" or "Split Tabs" are used.
- **Error Rates:** API failure rates to help us debug issues.
- **Performance Metrics:** categorization speed and batch processing times.

**We do NOT collect:**
- Personally Identifiable Information (PII) other than the optional feedback email.
- Specific URLs visited (URLs are processed for categorization but not tracked in analytics).
- User IP addresses (IP logging is disabled in our Analytics configuration).

## Data Security
- Your API Keys (if provided) are stored locally on your device in `chrome.storage.local` and never transmitted to us.
- All communication with AI providers uses standard HTTPS encryption.

## Changes to This Policy
We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page.

## Contact Us
If you have any questions about this Privacy Policy, please contact us via the feedback form in the extension.
