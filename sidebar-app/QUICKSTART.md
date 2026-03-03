# 🚀 Quick Start Guide

## Installation & Running (30 seconds)

```bash
cd sidebar-app
npm install
npm run dev
```

Open **http://localhost:5173** in your browser!

## What You'll See

The app loads with **5 demo projects** covering:
- React Performance Optimization (4 tabs)
- TypeScript Advanced Patterns (3 tabs)
- Framer Motion Animations (3 tabs)
- Tailwind CSS Design System (2 tabs)
- Browser Extension Development (3 tabs)

## 5-Minute Tour

### 1. Browse Projects (0:30)
- Scroll through project cards
- Notice emojis, tab counts, summaries
- See "✨ AI" badges on updated projects

### 2. View Details (1:00)
- Click any project card
- See full summary, takeaways, next steps
- View all tabs with links
- Click "Back to Projects"

### 3. AI Regeneration (1:30)
- Open a project
- Click "✨ Regenerate" button
- Watch shimmer animation
- New content appears with AI badge

### 4. Merge Projects (2:00)
- Click ⇄ icon in header
- Select 2+ projects with checkboxes
- Click "Merge Selected (X)"
- See new combined project with AI summary

### 5. Split Tabs (2:30)
- Open merged project (or any with 2+ tabs)
- Click "Split Tabs" button
- Select some tabs
- Click "Split to New Project"
- New project is created

### 6. Search & Create (3:00)
- Click 🔍 icon, search "React"
- Clear search
- Click "+ New Project"
- New empty project appears

### 7. Add Next Steps (3:30)
- Open any project
- Scroll to Next Steps
- Click "+ Add Step"
- Type something, press Enter

### 8. Analyze All (4:00)
- Go back to project list
- Click "⚡ Analyze Tabs"
- Wait for all projects to refresh
- Toast notification confirms

### 9. Persistence Test (4:30)
- Make any change (create, merge, split)
- Press F5 to reload page
- All changes are saved!

### 10. Insights (5:00)
- Scroll to bottom of list
- See AI Insights card
- Hover to expand
- View detailed metrics

## Common Commands

```bash
# Start development
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Type check
npx tsc --noEmit

# Clear demo data (in browser console)
localStorage.removeItem('tabmind-projects')
```

## Keyboard Tips

- **Tab**: Navigate between buttons
- **Enter**: Activate focused button
- **Escape**: Close modals (if implemented)

## Project Structure at a Glance

```
src/
├── components/          # React components
│   ├── Sidebar.tsx      # Main container
│   ├── ProjectCard.tsx  # Card component
│   ├── ProjectDetail.tsx # Detail view
│   ├── InsightsCard.tsx # Metrics widget
│   └── Toast.tsx        # Notifications
├── lib/                 # Utilities
│   ├── aiService.ts     # Mock AI
│   └── storage.ts       # Persistence
├── data/
│   └── demoData.ts      # Sample data
└── types/
    └── index.ts         # TypeScript types
```

## Key Files to Edit

| File | Purpose |
|------|---------|
| `src/components/Sidebar.tsx` | Main logic & state |
| `src/lib/aiService.ts` | AI mock responses |
| `src/data/demoData.ts` | Demo projects |
| `tailwind.config.js` | Theme & colors |
| `src/styles/index.css` | Global styles |

## Troubleshooting

**Problem**: Port 5173 already in use  
**Solution**: Vite auto-selects next port (5174, etc.)

**Problem**: TypeScript errors  
**Solution**: Run `npm install` again, restart editor

**Problem**: No demo data  
**Solution**: Check browser console for errors, clear localStorage

**Problem**: Changes not saving  
**Solution**: Check browser allows localStorage, check console

## Next Steps

1. ✅ **Run the app** - See it in action
2. ✅ **Test features** - Try merge, split, AI regeneration
3. ✅ **Read FEATURES.md** - Understand all capabilities
4. ✅ **Read SETUP.md** - Learn customization options
5. ✅ **Read README.md** - Full documentation

## Browser Extension Setup

Want to use as a real extension?

1. **Build**: `npm run build`
2. **Create manifest**: Copy `manifest.example.json` to project root as `manifest.json`
3. **Load**: Chrome → Extensions → Load Unpacked → Select folder
4. **Use**: Click extension icon → Sidebar opens!

---

**Need help?** Check:
- README.md - Full documentation
- FEATURES.md - Feature overview
- SETUP.md - Setup & customization




