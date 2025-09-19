# TabMind - Chrome Side Panel Extension

A Chrome extension that uses the native Side Panel API to provide AI-powered tab organization with a beautiful mind-map interface.

## Features

- **Native Side Panel**: Uses Chrome's built-in Side Panel API for a persistent, native experience
- **AI-Powered Categorization**: Automatically categorizes tabs into smart categories (Work, Learning, Entertainment, etc.)
- **Smart Tagging**: Adds contextual tags like "urgent", "important", "meeting", etc.
- **Priority Indicators**: Visual priority levels (high, medium, low)
- **Search & Filter**: Search through tabs by title, URL, or tags
- **Click to Open**: Click any tab to switch to it instantly
- **Beautiful UI**: Modern, clean interface with category cards and visual indicators

## Installation

1. **Load the Extension**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the `tabmind-extension` folder

2. **Access the Side Panel**:
   - Click the TabMind icon in the Chrome toolbar
   - The side panel will open on the right side of your browser
   - The panel stays open while you browse different tabs

## How to Use

1. **Capture Tabs**: Click "Capture" to get all your current open tabs
2. **AI Analyze**: Click "AI Analyze" to categorize and tag your tabs automatically
3. **Search**: Use the search bar to find specific tabs
4. **Navigate**: Click any tab to switch to it
5. **Organize**: Tabs are automatically grouped by category with visual indicators

## Categories

The AI automatically categorizes tabs into:
- **Work** (orange) - Job, meetings, projects, business
- **Learning** (green) - Tutorials, courses, education, research
- **Entertainment** (purple) - Games, videos, social media, fun
- **Shopping** (pink) - E-commerce, products, deals
- **Finance** (cyan) - Banking, investments, money management
- **Health** (lime) - Medical, fitness, wellness
- **Travel** (orange) - Hotels, flights, destinations
- **News** (red) - Articles, current events, updates
- **Development** (indigo) - Code, GitHub, programming
- **Research** (teal) - Studies, analysis, data

## Tags

Smart tags are added based on content:
- **Priority**: urgent, important
- **Context**: meeting, knowledge-building, financial-planning, family-planning, reading, project-work, research, shopping, entertainment

## Technical Details

- **Manifest V3**: Uses the latest Chrome extension format
- **Side Panel API**: Native Chrome side panel integration
- **No Build Process**: Simple HTML/CSS/JS that works immediately
- **Rule-Based AI**: Smart categorization using keyword matching
- **Chrome APIs**: Uses tabs, storage, and sidePanel APIs

## File Structure

```
tabmind-extension/
├── manifest.json          # Extension configuration
├── sidepanel.html         # Main side panel interface
├── sidepanel.js           # Side panel functionality
├── background-simple.js   # Background script
├── content-simple.js      # Content script
└── icons/                 # Extension icons
```

## Development

This is a simplified version that works without Node.js or build tools. The extension uses:
- Pure HTML/CSS/JavaScript
- Chrome Extension APIs
- Rule-based AI categorization
- Native side panel interface

## Future Enhancements

- Real AI integration (OpenAI, Claude, etc.)
- Drag-and-drop reordering
- Custom categories
- Tab notes and bookmarks
- Export/import functionality
- Advanced filtering options

## Browser Compatibility

- Chrome 114+ (Side Panel API requirement)
- Manifest V3
- Modern JavaScript features

## Privacy

- All processing happens locally in your browser
- No data is sent to external servers
- Tab information stays on your device
- No tracking or analytics

---

**TabMind** - Organize your browsing with AI-powered intelligence! 🧠✨
