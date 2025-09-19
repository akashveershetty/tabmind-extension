# TabMind - AI Tab Organizer

A browser extension that helps users automatically organize their open tabs using AI-powered smart categorization and tagging, with a visual mind-map interface.

## Features

- **AI-Powered Categorization**: Automatically groups tabs into categories (Work, Learning, Shopping, Parenting, Travel, etc.)
- **Smart Tagging**: Assigns contextual tags like "Urgent", "Important", "Knowledge-Building", etc.
- **Mind Map Interface**: Visual tree view with drag-and-drop support
- **Tab Management**: Open, close, and organize tabs directly from the extension
- **Search & Filter**: Find tabs by title, URL, domain, tags, or categories
- **Persistent Storage**: Saves all data locally using IndexedDB
- **Statistics**: View insights about your tab usage patterns

## Installation

### Prerequisites

1. **Node.js**: Install Node.js (version 16 or higher)
   - Download from [nodejs.org](https://nodejs.org/)
   - Or install via Homebrew: `brew install node`

2. **Chrome Browser**: The extension works with Chrome and Chromium-based browsers

### Setup Instructions

1. **Clone or download this repository**

2. **Install dependencies**:
   ```bash
   cd tabmind-extension
   npm install
   ```

3. **Build the extension**:
   ```bash
   npm run build
   ```

4. **Load the extension in Chrome**:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" in the top right
   - Click "Load unpacked" and select the `dist` folder
   - The TabMind extension should now appear in your extensions list

## Usage

1. **Click the TabMind icon** in your browser toolbar
2. **Click "Analyze Tabs"** to capture and categorize your open tabs
3. **Use the mind map view** to see tabs organized by category
4. **Drag and drop** tabs between categories to reorganize
5. **Click tabs** to open them in your browser
6. **Add notes** to tabs for personal reminders
7. **Use search and filters** to find specific tabs quickly

## Demo Mode

The extension includes a demo mode with sample data for testing and demonstration purposes. Toggle "Demo" mode in the header to use sample tabs instead of your real browser tabs.

## Development

### Project Structure

```
tabmind-extension/
├── src/
│   ├── components/          # React components
│   ├── hooks/              # Custom React hooks
│   ├── services/           # Business logic services
│   ├── styles/             # CSS styles
│   ├── background.js       # Extension background script
│   ├── content.js          # Content script
│   ├── popup.js            # Main popup entry point
│   └── popup.html          # Popup HTML template
├── icons/                  # Extension icons
├── manifest.json           # Extension manifest
├── package.json            # Dependencies and scripts
├── webpack.config.js       # Webpack configuration
└── tailwind.config.js      # Tailwind CSS configuration
```

### Available Scripts

- `npm run build`: Build the extension for production
- `npm run dev`: Build and watch for changes during development
- `npm start`: Start development server (for testing)

### Key Components

- **App.js**: Main application component
- **MindMapView.js**: Mind map visualization
- **TabList.js**: List view of tabs
- **Header.js**: Extension header with controls
- **SearchBar.js**: Search functionality
- **FilterPanel.js**: Filtering options

### Services

- **aiCategorization.js**: AI-powered categorization logic
- **storageService.js**: IndexedDB storage management
- **demoDataService.js**: Sample data for demonstration

## Technical Details

- **Manifest V3**: Uses the latest Chrome extension manifest
- **React 18**: Modern React with hooks
- **Tailwind CSS**: Utility-first CSS framework
- **@dnd-kit**: Drag and drop functionality
- **IndexedDB**: Client-side storage
- **Chrome APIs**: Tabs, storage, and messaging APIs

## Browser Compatibility

- Chrome 88+
- Edge 88+
- Other Chromium-based browsers

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
1. Check the GitHub issues page
2. Create a new issue with detailed information
3. Include browser version and extension version

## Roadmap

- [ ] Cloud sync support
- [ ] Advanced AI categorization
- [ ] Tab groups integration
- [ ] Export/import functionality
- [ ] Keyboard shortcuts
- [ ] Dark mode support
- [ ] Mobile companion app
