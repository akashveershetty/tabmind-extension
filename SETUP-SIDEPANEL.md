# TabMind Side Panel Setup Guide

## Quick Start

1. **Open Chrome Extensions**:
   - Go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)

2. **Load the Extension**:
   - Click "Load unpacked"
   - Select the `tabmind-extension` folder
   - The extension should appear in your extensions list

3. **Access the Side Panel**:
   - Click the TabMind icon in Chrome's toolbar
   - The side panel will open on the right side of your browser
   - It stays open while you browse different tabs!

## Features

✅ **Native Side Panel** - Uses Chrome's built-in side panel API  
✅ **AI Categorization** - Automatically groups tabs by category  
✅ **Smart Tagging** - Adds contextual tags (urgent, important, etc.)  
✅ **Search & Filter** - Find tabs quickly  
✅ **Click to Open** - Switch to any tab instantly  
✅ **Beautiful UI** - Modern, clean interface  

## How to Use

1. **Capture Tabs**: Click "Capture" to get all open tabs
2. **AI Analyze**: Click "AI Analyze" to categorize and tag them
3. **Search**: Use the search bar to find specific tabs
4. **Navigate**: Click any tab to switch to it

## Categories

Tabs are automatically categorized into:
- 🟠 **Work** - Job, meetings, projects
- 🟢 **Learning** - Tutorials, courses, education  
- 🟣 **Entertainment** - Games, videos, social media
- 🩷 **Shopping** - E-commerce, products
- 🔵 **Finance** - Banking, investments
- 🟢 **Health** - Medical, fitness
- 🟠 **Travel** - Hotels, flights
- 🔴 **News** - Articles, updates
- 🟦 **Development** - Code, GitHub
- 🟢 **Research** - Studies, analysis

## Troubleshooting

**Side panel not opening?**
- Make sure you're using Chrome 114+ (check `chrome://version/`)
- Try refreshing the extension page
- Check if the extension is enabled

**Tabs not categorizing?**
- Click "Capture" first to get your tabs
- Then click "AI Analyze" to categorize them
- The AI uses rule-based keyword matching

**Extension not loading?**
- Make sure all files are in the same folder
- Check that `manifest.json` is valid
- Try reloading the extension

## File Structure

```
tabmind-extension/
├── manifest.json          # Extension config
├── sidepanel.html         # Main interface
├── sidepanel.js           # Functionality
├── background-simple.js   # Background script
└── icons/                 # Extension icons
```

## Next Steps

- **Real AI Integration**: Replace rule-based categorization with actual AI
- **Drag & Drop**: Reorder tabs within categories
- **Custom Categories**: Create your own categories
- **Tab Notes**: Add notes to specific tabs
- **Export/Import**: Save and restore tab organizations

---

**Ready to organize your tabs with AI?** 🧠✨

Click the TabMind icon and start organizing!
