# Changelog

All notable changes to TabMind are documented here.

## [2.0.0] — 2026-02-09

### ✨ Added
- **AI-Powered Project Grouping** — tabs grouped by intent, not just domain
- **Project Summaries & Next Steps** — AI generates actionable insights per project
- **3-Tier AI Fallback** — Chrome Built-in AI → Gemini Cloud → rule-based
- **Default Gemini API Key** — works out of the box, no configuration needed
- **AI Setup Banner** — guides users to enable Chrome's built-in AI
- **Feedback System** — thumbs up/down with optional free-text comments
- **AI Feedback Loop** — negative feedback improves future categorizations
- **Analytics Service** — local usage instrumentation for product insights
- **Error Boundary** — crash recovery UI instead of white screen
- **Clickable Links** — URLs in summaries and next steps are clickable
- **Tab Split** — split tabs from one project into a new one
- **Project Merge** — combine multiple projects into one
- **All Tabs View** — flat list view alongside project groups
- **Settings Menu** — optional custom API key, developer tools

### 🔧 Changed
- Migrated from MindMap-centric to Project-centric UI
- IndexedDB schema updated to v6 with feedback and corrections stores
- `clearAllData()` now clears all stores including feedback and corrections
- Removed unused `onClearData` prop from Header component

### 🐛 Fixed
- IndexedDB `VersionError` from mismatched versions across files
- Service worker caching issues on extension reload

---

## [1.0.0] — Initial Release

### Added
- AI-powered tab categorization
- Mind map visualization
- Drag-and-drop tab organization
- Search and filter functionality
- IndexedDB persistence
- Demo mode with sample data
- Chrome Extension (Manifest V3)
