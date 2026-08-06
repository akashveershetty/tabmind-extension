# Chrome Web Store Listing — Wren AI — AI Tab & Session Manager

> Last Updated: 2026-07-29

---

## Store Listing

**Extension Name**: Wren AI — AI Tab & Session Manager

**Short Description** (132 chars max):
Context recovery engine for Chrome. Groups tabs by active task intent using on-device AI — 100% private, nothing leaves your browser.

---

### Detailed Description

(Copy-paste the block below into the Chrome Web Store "Detailed Description" field)

```
Wren AI is an intelligent context recovery engine for Chrome. It uses on-device AI to understand why you opened your tabs — not just what they are — and groups them into focused task workflows you can restore with one click.

Unlike basic tab managers that sort by domain or keyword, Wren AI reads the intent behind your browsing session. Whether you're debugging a build error, researching a job opportunity, or planning a trip — Wren AI clusters your tabs into clear, actionable project cards.

🆕 WHAT'S NEW IN v1.1 (Based on User Feedback)
We listened! Here's what the community asked for:

• ✉️ Email Sign-Up & Verification — Create your Wren AI account with a simple magic passcode sent directly to your email. Stay in the loop with product updates, new features, and ways to give feedback.

• 🔑 BYO Cloud AI Keys — Link your personal API key from OpenAI (GPT-4o), Anthropic (Claude), or Google (Gemini) for cloud-powered tab analysis. Perfect for users who want faster or more advanced AI grouping without waiting for the local model download.

• 🎨 Refreshed UI & Branding — New name, new look. The extension formerly known as TabMind is now Wren AI with a polished dark-slate design, smoother animations, and improved session restore.

✨ KEY FEATURES
• 🧠 100% On-Device AI — Uses Gemma 2B via WebGPU. Your tabs never leave your browser.
• 🔒 Private by Design — No cloud, no tracking, no data collection. Zero telemetry.
• 🎯 Intent-Based Grouping — Clusters tabs by active goal, not static categories.
• 💾 One-Click Session Restore — Jump back into any saved task without duplicate tabs.
• ✏️ Editable Projects — Rename groups, re-categorize tabs, or write custom summaries.
• 🔄 Re-Analyze Anytime — Sync new tabs while preserving your edits.
• 📋 Custom Instructions — Tell the AI exactly how you want your tabs organized.
• 🔑 BYO API Keys — Connect your own OpenAI, Claude, or Gemini key.
• 🌗 Dark & Light Mode — Sleek native side panel UI that matches your Chrome theme.

🛠 HOW IT WORKS
On first use, Wren AI downloads Gemma 2B (~1.6 GB) once to your browser cache. After that, all tab analysis runs instantly offline — even without an internet connection. Or, skip the download entirely by linking your own cloud AI key.

1. Browse normally with as many tabs as you need.
2. Open the Wren AI side panel from the toolbar.
3. Click "Re-Analyze" to group your open tabs by intent.
4. Click "Restore Session" on any project card to jump back into a saved workflow.

👤 WHO IT'S FOR
• Professionals juggling 50+ tabs across multiple projects
• Researchers who need reading material grouped by topic automatically
• Students managing course materials, YouTube lectures, and articles
• Engineers context-switching between debugging, docs, and deployments
• Anyone who values digital privacy and a clutter-free browser

🔐 PRIVACY FIRST
Wren AI never reads page content. It only uses tab titles and URLs — all processed locally by an on-device AI model. When using cloud AI keys, only tab titles and URLs are sent to your chosen provider via your own personal API key. No data is ever stored externally or shared with anyone.

🌐 Learn more at trywrenai.com
```

---

## Category

**Primary Category**: Productivity

**Single Purpose Statement**: Automatically organizes browser tabs by task execution intent using on-device AI and provides one-click session restoration.

**Primary Language**: English

---

## Graphics & Assets

| Asset | Dimensions | Status | Filename |
|-------|-----------|--------|----------|
| Store Icon [REQUIRED] | 128×128 PNG | ✅ Ready | icons/icon128.png |
| Small Icon | 16×16 PNG | ✅ Ready | icons/icon16.png |
| Medium Icon | 48×48 PNG | ✅ Ready | icons/icon48.png |
| Screenshot 1 [REQUIRED] | 1280×800 | ✅ Ready | assets/screenshot_mockup.png |
| Screenshot 2 [RECOMMENDED] | 1280×800 | 🟡 Prepared | assets/sidepanel_dark.png |
| Small Promo Tile | 440×280 | 🟡 Prepared | assets/promo_440x280.png |

---

## Permissions Justification

| Permission | Type | Justification |
|------------|------|---------------|
| `tabs` | permissions | Required to read open tab titles and URLs so the extension can group them by task intent and restore tab sessions upon user request. |
| `storage` | permissions | Required to save user preferences, theme selections, local AI model caching state, and organized project cards locally on device. |
| `activeTab` | permissions | Required to access details of the currently active tab when executing user-initiated context actions. |
| `sidePanel` | permissions | Required to render the main Wren AI workspace inside Chrome's native side panel interface. |
| `http://*/*`, `https://*/*` | host_permissions | Required to capture open tab metadata (titles/URLs) across user-visited pages for intent categorization. |
| `https://api.openai.com/*` | host_permissions | Required to send user-initiated categorization requests when the user chooses OpenAI as their cloud AI provider. |
| `https://api.anthropic.com/*` | host_permissions | Required to send user-initiated categorization requests when the user chooses Anthropic Claude as their cloud AI provider. |
| `https://generativelanguage.googleapis.com/*` | host_permissions | Required to send user-initiated categorization requests when the user chooses Gemini as their cloud AI provider. |

---

## Privacy & Data Use

### Data Collection

**Does the extension collect user data?** No. All data processing occurs locally on-device or via the user's own explicit AI API provider keys.

| Data Type | Collected? | Transmitted Off-Device? | Purpose | Shared with Third Parties? |
|-----------|-----------|------------------------|---------|---------------------------|
| Personally identifiable info | No | No | N/A | No |
| Health info | No | No | N/A | No |
| Financial info | No | No | N/A | No |
| Authentication info | No | No (API keys stored in local chrome.storage) | N/A | No |
| Personal communications | No | No | N/A | No |
| Location | No | No | N/A | No |
| Web history | No | No | Local intent grouping only | No |
| User activity | No | No | Local intent grouping only | No |
| Website content | No | No (Only tab titles/URLs processed) | Local intent grouping only | No |

### Data Use Certification
- [x] Data is NOT sold to third parties
- [x] Data is NOT used for purposes unrelated to the extension's core functionality
- [x] Data is NOT used for creditworthiness or lending purposes

---

## Privacy Policy

**Privacy Policy URL**: https://trywrenai.com/privacy

---

## Distribution

**Visibility**: Public
**Regions**: All regions
**Pricing**: Free

---

## Developer Info

**Publisher Name**: TabMind Builder
**Contact Email**: verify@auth.trywrenai.com
**Support URL**: https://trywrenai.com
**Homepage URL**: https://trywrenai.com

---

## Version History

| Version | Date | Changes | Status |
|---------|------|---------|--------|
| 1.0.0 | 2026-07 | Initial public release as "TabMind - Local AI" | Published |
| 1.1.0 | 2026-07-29 | Rebrand to Wren AI. Added email verification sign-up, GA4 analytics, session restore, intent-based grouping improvements, dark/light mode polish. | Draft |

---

## Review Notes

### Known Limitations / Considerations
- On-device local WebGPU Gemma 2B requires WebGPU support (Chrome 113+). If WebGPU is unavailable on low-end hardware, the app seamlessly falls back to cloud providers or local heuristic rules.
- First-time model download is ~1.6 GB. Subsequent launches use the cached model instantly.
