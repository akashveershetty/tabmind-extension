// Demo data service for MVP demonstration
// Provides realistic placeholder tab data for testing and demonstration

class DemoDataService {
  constructor() {
    this.demoTabs = this.generateDemoTabs();
  }

  generateDemoTabs() {
    return [
      // Work-related tabs
      {
        id: 'demo-1',
        title: 'Slack - Team Communication',
        url: 'https://app.slack.com/client/T1234567890',
        domain: 'app.slack.com',
        favicon: 'https://a.slack-edge.com/80588/img/ico/favicon.ico',
        category: 'work',
        categoryName: 'Work',
        categoryColor: '#f59e0b',
        tags: ['urgent', 'meeting', 'project-work'],
        priority: 'high',
        notes: 'Daily standup at 9 AM',
        lastAccessed: Date.now() - 300000, // 5 minutes ago
        active: true,
        pinned: false,
        windowId: 1,
        index: 0
      },
      {
        id: 'demo-2',
        title: 'GitHub - React Project Repository',
        url: 'https://github.com/company/react-project',
        domain: 'github.com',
        favicon: 'https://github.com/favicon.ico',
        category: 'work',
        categoryName: 'Work',
        categoryColor: '#f59e0b',
        tags: ['project-work', 'research'],
        priority: 'medium',
        notes: 'Need to review PR #42',
        lastAccessed: Date.now() - 600000, // 10 minutes ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 1
      },
      {
        id: 'demo-3',
        title: 'Jira - Sprint Planning Board',
        url: 'https://company.atlassian.net/jira/boards/123',
        domain: 'company.atlassian.net',
        favicon: 'https://wac-cdn.atlassian.com/favicon.ico',
        category: 'work',
        categoryName: 'Work',
        categoryColor: '#f59e0b',
        tags: ['project-work', 'deadline'],
        priority: 'high',
        notes: 'Sprint ends Friday',
        lastAccessed: Date.now() - 900000, // 15 minutes ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 2
      },

      // Learning tabs
      {
        id: 'demo-4',
        title: 'React Documentation - Hooks',
        url: 'https://reactjs.org/docs/hooks-intro.html',
        domain: 'reactjs.org',
        favicon: 'https://reactjs.org/favicon.ico',
        category: 'learning',
        categoryName: 'Learning',
        categoryColor: '#10b981',
        tags: ['knowledge-building', 'research'],
        priority: 'medium',
        notes: 'Understanding useEffect hook',
        lastAccessed: Date.now() - 1200000, // 20 minutes ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 3
      },
      {
        id: 'demo-5',
        title: 'Coursera - Machine Learning Course',
        url: 'https://www.coursera.org/learn/machine-learning',
        domain: 'coursera.org',
        favicon: 'https://d3njjcbhbojbot.cloudfront.net/web/images/favicons/favicon-v2-194x194.png',
        category: 'learning',
        categoryName: 'Learning',
        categoryColor: '#10b981',
        tags: ['knowledge-building', 'research'],
        priority: 'low',
        notes: 'Week 3 assignment due soon',
        lastAccessed: Date.now() - 1800000, // 30 minutes ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 4
      },
      {
        id: 'demo-6',
        title: 'Stack Overflow - React State Management',
        url: 'https://stackoverflow.com/questions/123456/react-state-management',
        domain: 'stackoverflow.com',
        favicon: 'https://cdn.sstatic.net/Sites/stackoverflow/img/favicon.ico',
        category: 'learning',
        categoryName: 'Learning',
        categoryColor: '#10b981',
        tags: ['knowledge-building', 'research'],
        priority: 'medium',
        notes: 'Redux vs Context API discussion',
        lastAccessed: Date.now() - 2400000, // 40 minutes ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 5
      },

      // Shopping tabs
      {
        id: 'demo-7',
        title: 'Amazon - Wireless Headphones',
        url: 'https://www.amazon.com/dp/B08N5WRWNW',
        domain: 'amazon.com',
        favicon: 'https://www.amazon.com/favicon.ico',
        category: 'shopping',
        categoryName: 'Shopping',
        categoryColor: '#8b5cf6',
        tags: ['shopping'],
        priority: 'low',
        notes: 'Sony WH-1000XM4 - $350',
        lastAccessed: Date.now() - 3000000, // 50 minutes ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 6
      },
      {
        id: 'demo-8',
        title: 'Target - Baby Registry',
        url: 'https://www.target.com/registry/baby/123456',
        domain: 'target.com',
        favicon: 'https://www.target.com/favicon.ico',
        category: 'shopping',
        categoryName: 'Shopping',
        categoryColor: '#8b5cf6',
        tags: ['shopping', 'family-planning'],
        priority: 'medium',
        notes: 'Baby shower next month',
        lastAccessed: Date.now() - 3600000, // 1 hour ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 7
      },

      // Parenting tabs
      {
        id: 'demo-9',
        title: 'Daycare Center - Little Sprouts Academy',
        url: 'https://www.littlesproutsacademy.com/enrollment',
        domain: 'littlesproutsacademy.com',
        favicon: 'https://www.littlesproutsacademy.com/favicon.ico',
        category: 'parenting',
        categoryName: 'Parenting',
        categoryColor: '#f97316',
        tags: ['family-planning', 'urgent'],
        priority: 'high',
        notes: 'Tour scheduled for next week',
        lastAccessed: Date.now() - 4200000, // 1.2 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 8
      },
      {
        id: 'demo-10',
        title: 'BabyCenter - 6 Month Development',
        url: 'https://www.babycenter.com/baby/6-months',
        domain: 'babycenter.com',
        favicon: 'https://www.babycenter.com/favicon.ico',
        category: 'parenting',
        categoryName: 'Parenting',
        categoryColor: '#f97316',
        tags: ['family-planning', 'reading'],
        priority: 'medium',
        notes: 'Milestone tracking',
        lastAccessed: Date.now() - 4800000, // 1.3 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 9
      },

      // Travel tabs
      {
        id: 'demo-11',
        title: 'Booking.com - Hotel in Paris',
        url: 'https://www.booking.com/hotel/fr/paris-marriott.html',
        domain: 'booking.com',
        favicon: 'https://www.booking.com/favicon.ico',
        category: 'travel',
        categoryName: 'Travel',
        categoryColor: '#06b6d4',
        tags: ['entertainment'],
        priority: 'low',
        notes: 'Summer vacation planning',
        lastAccessed: Date.now() - 5400000, // 1.5 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 10
      },
      {
        id: 'demo-12',
        title: 'Expedia - Flight Search Results',
        url: 'https://www.expedia.com/Flights/Search',
        domain: 'expedia.com',
        favicon: 'https://www.expedia.com/favicon.ico',
        category: 'travel',
        categoryName: 'Travel',
        categoryColor: '#06b6d4',
        tags: ['entertainment'],
        priority: 'low',
        notes: 'NYC to Paris, July dates',
        lastAccessed: Date.now() - 6000000, // 1.7 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 11
      },

      // Social/Entertainment tabs
      {
        id: 'demo-13',
        title: 'YouTube - React Tutorial Series',
        url: 'https://www.youtube.com/watch?v=1234567890',
        domain: 'youtube.com',
        favicon: 'https://www.youtube.com/favicon.ico',
        category: 'social',
        categoryName: 'Social',
        categoryColor: '#ec4899',
        tags: ['knowledge-building', 'entertainment'],
        priority: 'low',
        notes: 'Part 3 of 10',
        lastAccessed: Date.now() - 6600000, // 1.8 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 12
      },
      {
        id: 'demo-14',
        title: 'Netflix - Stranger Things Season 4',
        url: 'https://www.netflix.com/watch/1234567890',
        domain: 'netflix.com',
        favicon: 'https://www.netflix.com/favicon.ico',
        category: 'entertainment',
        categoryName: 'Entertainment',
        categoryColor: '#a855f7',
        tags: ['entertainment'],
        priority: 'low',
        notes: 'Episode 6 - almost done!',
        lastAccessed: Date.now() - 7200000, // 2 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 13
      },

      // Finance tabs
      {
        id: 'demo-15',
        title: 'Chase Bank - Account Overview',
        url: 'https://secure01a.chase.com/web/auth/dashboard',
        domain: 'secure01a.chase.com',
        favicon: 'https://www.chase.com/favicon.ico',
        category: 'finance',
        categoryName: 'Finance',
        categoryColor: '#84cc16',
        tags: ['financial-planning', 'important'],
        priority: 'medium',
        notes: 'Check monthly statement',
        lastAccessed: Date.now() - 7800000, // 2.2 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 14
      },
      {
        id: 'demo-16',
        title: 'Mint - Budget Tracking',
        url: 'https://mint.intuit.com/overview.event',
        domain: 'mint.intuit.com',
        favicon: 'https://mint.intuit.com/favicon.ico',
        category: 'finance',
        categoryName: 'Finance',
        categoryColor: '#84cc16',
        tags: ['financial-planning'],
        priority: 'medium',
        notes: 'Monthly budget review',
        lastAccessed: Date.now() - 8400000, // 2.3 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 15
      },

      // Health tabs
      {
        id: 'demo-17',
        title: 'MyChart - Doctor Appointment',
        url: 'https://mychart.healthcare.org/MyChart/default.asp',
        domain: 'mychart.healthcare.org',
        favicon: 'https://mychart.healthcare.org/favicon.ico',
        category: 'health',
        categoryName: 'Health',
        categoryColor: '#ef4444',
        tags: ['important'],
        priority: 'high',
        notes: 'Annual checkup next Tuesday',
        lastAccessed: Date.now() - 9000000, // 2.5 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 16
      },
      {
        id: 'demo-18',
        title: 'WebMD - Cold Symptoms',
        url: 'https://www.webmd.com/cold-and-flu/cold-guide',
        domain: 'webmd.com',
        favicon: 'https://www.webmd.com/favicon.ico',
        category: 'health',
        categoryName: 'Health',
        categoryColor: '#ef4444',
        tags: ['reading'],
        priority: 'low',
        notes: 'Researching symptoms',
        lastAccessed: Date.now() - 9600000, // 2.7 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 17
      },

      // Uncategorized tabs
      {
        id: 'demo-19',
        title: 'Random Wikipedia Article',
        url: 'https://en.wikipedia.org/wiki/Quantum_computing',
        domain: 'en.wikipedia.org',
        favicon: 'https://en.wikipedia.org/favicon.ico',
        category: 'uncategorized',
        categoryName: 'Uncategorized',
        categoryColor: '#6b7280',
        tags: ['reading', 'research'],
        priority: 'low',
        notes: 'Interesting read',
        lastAccessed: Date.now() - 10200000, // 2.8 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 18
      },
      {
        id: 'demo-20',
        title: 'Google Search - Best Coffee Shops',
        url: 'https://www.google.com/search?q=best+coffee+shops+near+me',
        domain: 'google.com',
        favicon: 'https://www.google.com/favicon.ico',
        category: 'uncategorized',
        categoryName: 'Uncategorized',
        categoryColor: '#6b7280',
        tags: ['research'],
        priority: 'low',
        notes: 'Looking for new places',
        lastAccessed: Date.now() - 10800000, // 3 hours ago
        active: false,
        pinned: false,
        windowId: 1,
        index: 19
      }
    ];
  }

  getDemoTabs() {
    return this.demoTabs;
  }

  getDemoTabsByCategory(category) {
    return this.demoTabs.filter(tab => tab.category === category);
  }

  getDemoTabsByTag(tag) {
    return this.demoTabs.filter(tab => tab.tags.includes(tag));
  }

  getDemoTabsByPriority(priority) {
    return this.demoTabs.filter(tab => tab.priority === priority);
  }

  getDemoCategories() {
    const categories = {};
    this.demoTabs.forEach(tab => {
      if (!categories[tab.category]) {
        categories[tab.category] = {
          id: tab.category,
          name: tab.categoryName,
          color: tab.categoryColor,
          count: 0
        };
      }
      categories[tab.category].count++;
    });
    return Object.values(categories);
  }

  getDemoTags() {
    const tags = {};
    this.demoTabs.forEach(tab => {
      tab.tags.forEach(tag => {
        if (!tags[tag]) {
          tags[tag] = {
            id: tag,
            name: tag.split('-').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' '),
            count: 0
          };
        }
        tags[tag].count++;
      });
    });
    return Object.values(tags);
  }

  getDemoStatistics() {
    const tabs = this.demoTabs;
    const categories = this.getDemoCategories();
    const tags = this.getDemoTags();
    
    return {
      totalTabs: tabs.length,
      categories: categories.length,
      tags: tags.length,
      highPriorityTabs: tabs.filter(tab => tab.priority === 'high').length,
      mediumPriorityTabs: tabs.filter(tab => tab.priority === 'medium').length,
      lowPriorityTabs: tabs.filter(tab => tab.priority === 'low').length,
      mostCommonCategory: categories.reduce((prev, current) => 
        (prev.count > current.count) ? prev : current
      ),
      mostCommonTag: tags.reduce((prev, current) => 
        (prev.count > current.count) ? prev : current
      )
    };
  }

  // Generate additional demo data for testing
  generateAdditionalTabs(count = 5) {
    const additionalTabs = [];
    const domains = [
      'medium.com', 'dev.to', 'hashnode.com', 'freecodecamp.org',
      'codepen.io', 'jsfiddle.net', 'codepen.io', 'repl.it'
    ];
    
    const titles = [
      'How to Build a React Component',
      'JavaScript ES6 Features Guide',
      'CSS Grid Layout Tutorial',
      'Node.js Best Practices',
      'Database Design Patterns'
    ];

    for (let i = 0; i < count; i++) {
      const randomDomain = domains[Math.floor(Math.random() * domains.length)];
      const randomTitle = titles[Math.floor(Math.random() * titles.length)];
      
      additionalTabs.push({
        id: `demo-additional-${i + 1}`,
        title: randomTitle,
        url: `https://${randomDomain}/article-${i + 1}`,
        domain: randomDomain,
        favicon: `https://${randomDomain}/favicon.ico`,
        category: 'learning',
        categoryName: 'Learning',
        categoryColor: '#10b981',
        tags: ['knowledge-building', 'research'],
        priority: 'low',
        notes: '',
        lastAccessed: Date.now() - (i + 1) * 600000, // Staggered times
        active: false,
        pinned: false,
        windowId: 1,
        index: 20 + i
      });
    }

    return additionalTabs;
  }
}

export default DemoDataService;

