import { Project } from '../types';

export const demoProjects: Project[] = [
  {
    id: '1',
    title: 'React Performance Optimization',
    emoji: '⚡',
    category: 'Development',
    tabs: [
      {
        id: '1-1',
        title: 'React.memo and useMemo - Complete Guide',
        url: 'https://react.dev/reference/react/memo',
        domain: 'react.dev',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 30), // 30 mins ago
      },
      {
        id: '1-2',
        title: 'Optimizing Performance - React Documentation',
        url: 'https://react.dev/learn/render-and-commit',
        domain: 'react.dev',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 45),
      },
      {
        id: '1-3',
        title: 'React Performance Tips | Kent C. Dodds',
        url: 'https://kentcdodds.com/blog/fix-the-slow-render-before-you-fix-the-re-render',
        domain: 'kentcdodds.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60),
      },
      {
        id: '1-4',
        title: 'Profiling React Apps with Chrome DevTools',
        url: 'https://developer.chrome.com/docs/devtools/performance/react',
        domain: 'developer.chrome.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 90),
      },
    ],
    summary:
      'Comprehensive research on React performance optimization techniques, covering memoization strategies, render optimization, and profiling tools for building faster React applications.',
    keyTakeaways: [
      'React.memo prevents unnecessary re-renders for functional components',
      'useMemo and useCallback help optimize expensive computations',
      'Chrome DevTools Profiler identifies performance bottlenecks',
    ],
    nextSteps: [
      'Implement memoization in current dashboard project',
      'Set up performance monitoring with React Profiler',
      'Create performance testing checklist for team',
    ],
    lastUpdated: new Date(Date.now() - 1000 * 60 * 20),
    aiUpdated: true,
  },
  {
    id: '2',
    title: 'TypeScript Advanced Patterns',
    emoji: '🔷',
    category: 'Development',
    tabs: [
      {
        id: '2-1',
        title: 'Advanced TypeScript Patterns',
        url: 'https://www.typescriptlang.org/docs/handbook/2/types-from-types.html',
        domain: 'typescriptlang.org',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 120),
      },
      {
        id: '2-2',
        title: 'TypeScript Generics In Depth',
        url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html',
        domain: 'typescriptlang.org',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 150),
      },
      {
        id: '2-3',
        title: 'Conditional Types - TypeScript Deep Dive',
        url: 'https://basarat.gitbook.io/typescript/type-system/conditional-types',
        domain: 'basarat.gitbook.io',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 180),
      },
    ],
    summary:
      'Deep dive into advanced TypeScript features including generics, conditional types, and mapped types for building type-safe, scalable applications.',
    keyTakeaways: [
      'Generics enable reusable, type-safe code patterns',
      'Conditional types allow complex type transformations',
      'Mapped types help create variations of existing types',
    ],
    nextSteps: [
      'Refactor API layer with advanced generic patterns',
      'Create utility types library for the team',
      'Document TypeScript best practices',
    ],
    lastUpdated: new Date(Date.now() - 1000 * 60 * 100),
  },
  {
    id: '3',
    title: 'Framer Motion Animation Techniques',
    emoji: '🎬',
    category: 'Design',
    tabs: [
      {
        id: '3-1',
        title: 'Framer Motion Documentation',
        url: 'https://www.framer.com/motion/',
        domain: 'framer.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 2),
      },
      {
        id: '3-2',
        title: 'Animation Best Practices',
        url: 'https://www.framer.com/motion/animation/',
        domain: 'framer.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 3),
      },
      {
        id: '3-3',
        title: 'Gesture Animations with Framer Motion',
        url: 'https://www.framer.com/motion/gestures/',
        domain: 'framer.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 4),
      },
    ],
    summary:
      'Exploring Framer Motion for creating smooth, production-ready animations in React applications with focus on gestures and layout animations.',
    keyTakeaways: [
      'AnimatePresence enables smooth mount/unmount transitions',
      'Layout animations automatically handle element repositioning',
      'Gesture detection built into motion components',
    ],
    nextSteps: [
      'Add page transitions to main app',
      'Create reusable animation component library',
      'Test performance on lower-end devices',
    ],
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 2),
    aiUpdated: true,
  },
  {
    id: '4',
    title: 'Tailwind CSS Design System',
    emoji: '🎨',
    category: 'Design',
    tabs: [
      {
        id: '4-1',
        title: 'Tailwind CSS Documentation',
        url: 'https://tailwindcss.com/docs',
        domain: 'tailwindcss.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 5),
      },
      {
        id: '4-2',
        title: 'Building a Design System with Tailwind',
        url: 'https://tailwindcss.com/docs/adding-custom-styles',
        domain: 'tailwindcss.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 6),
      },
    ],
    summary:
      'Research on building a consistent design system using Tailwind CSS, exploring customization options and component patterns.',
    keyTakeaways: [
      'Tailwind config enables design token customization',
      'Plugin system extends core functionality',
    ],
    nextSteps: [
      'Define brand colors in Tailwind config',
      'Create component documentation',
    ],
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 5),
  },
  {
    id: '5',
    title: 'Browser Extension Development',
    emoji: '🧩',
    category: 'Development',
    tabs: [
      {
        id: '5-1',
        title: 'Chrome Extensions - Getting Started',
        url: 'https://developer.chrome.com/docs/extensions/mv3/getstarted/',
        domain: 'developer.chrome.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 8),
      },
      {
        id: '5-2',
        title: 'Manifest V3 Migration Guide',
        url: 'https://developer.chrome.com/docs/extensions/mv3/intro/',
        domain: 'developer.chrome.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 9),
      },
      {
        id: '5-3',
        title: 'Chrome Extension React Setup',
        url: 'https://github.com/extend-chrome/create-react-app',
        domain: 'github.com',
        lastAccessed: new Date(Date.now() - 1000 * 60 * 60 * 10),
      },
    ],
    summary:
      'Learning modern browser extension development with Manifest V3, focusing on React integration and side panel APIs.',
    keyTakeaways: [
      'Manifest V3 requires service workers instead of background pages',
      'Side Panel API provides better UX for extensions',
      'Content scripts can communicate with React apps',
    ],
    nextSteps: [
      'Complete extension prototype',
      'Test across different browsers',
      'Prepare for Chrome Web Store submission',
    ],
    lastUpdated: new Date(Date.now() - 1000 * 60 * 60 * 7),
  },
];



