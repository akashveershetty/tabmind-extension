# Setup Instructions

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open in browser:**
   - Navigate to http://localhost:5173
   - The sidebar will load with demo data

## Features to Test

### 1. Basic Navigation
- Click on any project card to view details
- Click "Back to Projects" to return to list view
- All transitions are animated

### 2. Create New Project
- Click "+ New Project" button at the bottom
- A new empty project will be created
- Click on it to view details and customize

### 3. Search Projects
- Click the 🔍 icon in the header
- Type to filter projects by title or summary
- Clear search to see all projects

### 4. AI Features
- **Regenerate Summary**: In detail view, click "✨ Regenerate"
  - Watch the shimmer animation
  - New summary, takeaways, and steps will be generated
  - "✨ AI" badge appears on the card

- **Analyze All Tabs**: Click "⚡ Analyze Tabs" button
  - All projects get fresh AI-generated content
  - Toast notification confirms completion

### 5. Merge Projects
- Click the ⇄ icon in header to enter merge mode
- Checkboxes appear on all project cards
- Select 2+ projects
- Click "Merge Selected (X)" button
- Projects are combined with new AI summary

### 6. Split Tabs
- Open any project with 2+ tabs
- Click "Split Tabs" button
- Select tabs with checkboxes
- Click "Split to New Project"
- Selected tabs move to a new project

### 7. Add Next Steps
- In detail view, scroll to "Next Steps" section
- Click "+ Add Step"
- Enter text and press Enter or click "Add"
- New step is added and persisted

### 8. Insights Card
- Scroll to bottom of project list
- See AI Insights card with metrics
- Hover to expand and see more details

### 9. Data Persistence
- Make any changes (create, merge, split)
- Refresh the page (F5)
- All changes are preserved in localStorage

## Customization

### Change Primary Color
Edit `tailwind.config.js`:
```js
colors: {
  primary: '#2563EB', // Your color here
}
```

### Change Sidebar Width
Edit `tailwind.config.js`:
```js
width: {
  'sidebar': '360px', // Your width here
}
```

### Customize AI Responses
Edit `src/lib/aiService.ts` to modify mock responses or add real API calls.

### Clear Demo Data
Open browser console and run:
```js
localStorage.removeItem('tabmind-projects')
```
Then refresh the page.

## Browser Extension Integration

### Chrome/Edge Extension

1. **Build the project:**
   ```bash
   npm run build
   ```

2. **Create manifest.json** in project root:
   ```json
   {
     "manifest_version": 3,
     "name": "TabMind",
     "version": "1.0.0",
     "description": "AI-powered tab organization",
     "permissions": ["sidePanel", "tabs"],
     "side_panel": {
       "default_path": "dist/index.html"
     },
     "action": {
       "default_title": "Open TabMind Sidebar"
     },
     "icons": {
       "16": "icons/icon16.png",
       "48": "icons/icon48.png",
       "128": "icons/icon128.png"
     }
   }
   ```

3. **Load extension:**
   - Open Chrome/Edge
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked"
   - Select the project folder

4. **Open sidebar:**
   - Click extension icon
   - Sidebar appears on the right

## Troubleshooting

### Port Already in Use
If port 5173 is taken, Vite will automatically use the next available port.

### TypeScript Errors
Run type checking:
```bash
npx tsc --noEmit
```

### Clear Cache
```bash
rm -rf node_modules package-lock.json
npm install
```

## Next Steps

- Add real OpenAI API integration
- Connect to actual browser tabs API
- Add user authentication
- Deploy to Chrome Web Store
- Add keyboard shortcuts
- Implement drag & drop for tabs



