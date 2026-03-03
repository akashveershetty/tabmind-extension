# TabMind Sidebar - AI-Powered Tab Organization

A complete React + Tailwind CSS + Framer Motion prototype for a browser extension sidebar that intelligently organizes tabs into categorized projects.

## Features

✨ **Smart Hybrid Organization**
- Intent-based categorization (Shopping, Learning, Work, Research, etc.)
- AI-generated project summaries
- Key takeaways extraction
- Smart action items based on category
- Instant grouping (no API delays)

🔄 **Merge & Split**
- Merge multiple projects with AI-generated unified summaries
- Split tabs from one project into new projects
- Checkbox-based selection interface

💾 **Data Persistence**
- All data persists in localStorage
- Survives page reloads
- Demo data included

🎨 **Beautiful UI**
- Smooth Framer Motion animations
- Tailwind CSS styling
- 360px sidebar width (optimized for browser extensions)
- Hover effects and micro-interactions

## Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **Framer Motion** - Animations
- **Vite** - Build tool

## Getting Started

### Installation

```bash
cd sidebar-app
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build

```bash
npm run build
```

The build output will be in the `dist` directory.

## Project Structure

```
sidebar-app/
├── src/
│   ├── components/
│   │   ├── Sidebar.tsx          # Main container component
│   │   ├── ProjectCard.tsx      # Individual project cards
│   │   ├── ProjectDetail.tsx    # Detail view with tabs
│   │   ├── InsightsCard.tsx     # AI insights widget
│   │   └── Toast.tsx            # Toast notifications
│   ├── lib/
│   │   ├── aiService.ts         # Mock AI functions
│   │   └── storage.ts           # localStorage utilities
│   ├── data/
│   │   └── demoData.ts          # Demo projects
│   ├── types/
│   │   └── index.ts             # TypeScript types
│   ├── styles/
│   │   └── index.css            # Global styles
│   ├── App.tsx                  # Root component
│   └── main.tsx                 # Entry point
├── index.html
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── vite.config.js
```

## Key Components

### Sidebar
Main component handling:
- Project list view
- Merge/split mode toggle
- Search functionality
- Create new projects
- AI analysis of all projects

### ProjectCard
Individual project cards with:
- Emoji/category indicator
- Title and tab count
- Last updated timestamp
- Summary preview
- AI update badge
- Selection checkbox (merge mode)

### ProjectDetail
Detailed view with:
- Project summary (with AI regeneration)
- Key takeaways list
- Next steps (with add functionality)
- Tabs list with split mode
- External link icons

### InsightsCard
Expandable card showing:
- Total projects and tabs
- Average tabs per project
- Recently updated count
- Organization score

## AI Service

The AI service (`src/lib/aiService.ts`) provides mock functions that simulate API delays:

- `generateProjectSummary()` - Creates project summaries
- `generateKeyTakeaways()` - Extracts key points
- `generateNextSteps()` - Suggests action items
- `categorizeTab()` - Categorizes tabs by domain

**Future Integration:** Replace mock functions with actual OpenAI API calls by implementing the `callOpenAI()` function.

## Data Persistence

All data is automatically saved to localStorage:
- Projects and their metadata
- Tabs within projects
- Summaries, takeaways, and next steps
- Merge/split results

## Animations

Framer Motion powers:
- Page transitions (list ↔ detail)
- Card entrance animations
- Mode transitions (normal ↔ merge/split)
- AI regeneration shimmer
- Toast notifications
- Expandable sections

## Customization

### Colors
Edit `tailwind.config.js`:
```js
colors: {
  primary: '#2563EB', // Change primary color
}
```

### Sidebar Width
Edit `tailwind.config.js`:
```js
width: {
  'sidebar': '360px', // Change sidebar width
}
```

### AI Responses
Edit `src/lib/aiService.ts` to customize mock AI responses or integrate real API.

## Browser Extension Integration

To integrate into a browser extension:

1. Build the project: `npm run build`
2. Copy `dist` folder contents to your extension
3. In `manifest.json`, set the sidebar panel:
```json
{
  "side_panel": {
    "default_path": "dist/index.html"
  }
}
```

## License

MIT

