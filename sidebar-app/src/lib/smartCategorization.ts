// Smart tab categorization by intent and type
import { Tab } from '../types';

export type TabCategory = 
  | 'Shopping'      // Purchase intent
  | 'Research'      // Information gathering
  | 'Learning'      // Educational content
  | 'Work'          // Professional tools/docs
  | 'Entertainment' // Videos, social, news
  | 'Finance'       // Banking, investing
  | 'Travel'        // Flights, hotels, planning
  | 'Health'        // Medical, fitness
  | 'Productivity'; // Tools, utilities

interface CategoryPattern {
  domains: string[];
  urlPatterns: string[];
  titleKeywords: string[];
  emoji: string;
}

const CATEGORY_PATTERNS: Record<TabCategory, CategoryPattern> = {
  Shopping: {
    domains: ['amazon.com', 'ebay.com', 'walmart.com', 'target.com', 'etsy.com', 'shopify.com', 'aliexpress.com', 'bestbuy.com'],
    urlPatterns: ['/cart', '/checkout', '/product/', '/item/', '/buy', '/shop', '/store'],
    titleKeywords: ['buy', 'purchase', 'cart', 'checkout', 'price', 'deal', 'sale', 'order', '$'],
    emoji: '🛍️',
  },
  
  Learning: {
    domains: ['coursera.org', 'udemy.com', 'udacity.com', 'edx.org', 'khanacademy.org', 'pluralsight.com', 'skillshare.com', 'freecodecamp.org', 'codecademy.com'],
    urlPatterns: ['/course', '/learn', '/tutorial', '/lesson', '/class', '/training'],
    titleKeywords: ['tutorial', 'course', 'learn', 'guide', 'lesson', 'training', 'introduction', 'beginner', 'advanced'],
    emoji: '📚',
  },
  
  Work: {
    domains: ['github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com', 'docs.google.com', 'notion.so', 'linear.app', 'jira.atlassian.com', 'trello.com', 'asana.com', 'slack.com'],
    urlPatterns: ['/docs/', '/documentation', '/api/', '/wiki/', '/issues', '/pull'],
    titleKeywords: ['documentation', 'api', 'docs', 'reference', 'spec', 'guide', 'issue', 'pull request', 'code'],
    emoji: '💼',
  },
  
  Research: {
    domains: ['scholar.google.com', 'arxiv.org', 'researchgate.net', 'medium.com', 'dev.to', 'reddit.com', 'quora.com', 'wikipedia.org'],
    urlPatterns: ['/article', '/post', '/blog', '/paper', '/research', '/wiki'],
    titleKeywords: ['article', 'research', 'study', 'analysis', 'review', 'overview', 'comparison', 'vs', 'best'],
    emoji: '🔬',
  },
  
  Entertainment: {
    domains: ['youtube.com', 'netflix.com', 'spotify.com', 'twitch.tv', 'twitter.com', 'x.com', 'instagram.com', 'tiktok.com', 'reddit.com'],
    urlPatterns: ['/watch', '/video', '/playlist', '/channel', '/stream'],
    titleKeywords: ['watch', 'video', 'music', 'stream', 'podcast', 'episode', 'show'],
    emoji: '🎬',
  },
  
  Finance: {
    domains: ['bankofamerica.com', 'chase.com', 'wellsfargo.com', 'paypal.com', 'venmo.com', 'mint.com', 'robinhood.com', 'coinbase.com', 'etrade.com', 'fidelity.com'],
    urlPatterns: ['/banking', '/account', '/investment', '/portfolio', '/stocks'],
    titleKeywords: ['bank', 'account', 'balance', 'investment', 'stock', 'crypto', 'finance', 'payment', 'transfer'],
    emoji: '💰',
  },
  
  Travel: {
    domains: ['expedia.com', 'booking.com', 'airbnb.com', 'kayak.com', 'tripadvisor.com', 'hotels.com', 'google.com/flights', 'united.com', 'delta.com'],
    urlPatterns: ['/flights', '/hotels', '/travel', '/booking', '/reservation'],
    titleKeywords: ['flight', 'hotel', 'booking', 'travel', 'trip', 'vacation', 'airbnb', 'reservation'],
    emoji: '✈️',
  },
  
  Health: {
    domains: ['webmd.com', 'mayoclinic.org', 'healthline.com', 'nih.gov', 'cdc.gov', 'myfitnesspal.com', 'fitbit.com'],
    urlPatterns: ['/health', '/medical', '/fitness', '/wellness', '/symptoms'],
    titleKeywords: ['health', 'medical', 'doctor', 'fitness', 'exercise', 'wellness', 'symptoms', 'treatment'],
    emoji: '⚕️',
  },
  
  Productivity: {
    domains: ['google.com', 'gmail.com', 'calendar.google.com', 'drive.google.com', 'dropbox.com', 'evernote.com', 'todoist.com'],
    urlPatterns: ['/mail', '/calendar', '/drive', '/docs', '/sheets'],
    titleKeywords: ['email', 'calendar', 'document', 'spreadsheet', 'notes', 'tasks', 'todo'],
    emoji: '⚡',
  },
};

/**
 * Categorize a tab by analyzing domain, URL, and title
 */
export function categorizeTab(tab: Tab): TabCategory {
  const domain = tab.domain.toLowerCase();
  const url = tab.url.toLowerCase();
  const title = tab.title.toLowerCase();
  
  // Score each category
  const scores: Record<TabCategory, number> = {
    Shopping: 0,
    Learning: 0,
    Work: 0,
    Research: 0,
    Entertainment: 0,
    Finance: 0,
    Travel: 0,
    Health: 0,
    Productivity: 0,
  };
  
  for (const [category, patterns] of Object.entries(CATEGORY_PATTERNS) as [TabCategory, CategoryPattern][]) {
    // Check domains (highest weight)
    if (patterns.domains.some(d => domain.includes(d))) {
      scores[category] += 10;
    }
    
    // Check URL patterns (medium weight)
    if (patterns.urlPatterns.some(p => url.includes(p))) {
      scores[category] += 5;
    }
    
    // Check title keywords (lower weight)
    const matchedKeywords = patterns.titleKeywords.filter(k => title.includes(k));
    scores[category] += matchedKeywords.length * 2;
  }
  
  // Get category with highest score
  const bestCategory = (Object.entries(scores) as [TabCategory, number][])
    .sort((a, b) => b[1] - a[1])[0][0];
  
  // Default to Research if no strong signal
  if (scores[bestCategory] === 0) {
    return 'Research';
  }
  
  return bestCategory;
}

/**
 * Group tabs by category
 */
export function groupTabsByCategory(tabs: Tab[]): Map<TabCategory, Tab[]> {
  const groups = new Map<TabCategory, Tab[]>();
  
  tabs.forEach(tab => {
    const category = categorizeTab(tab);
    if (!groups.has(category)) {
      groups.set(category, []);
    }
    groups.get(category)!.push(tab);
  });
  
  return groups;
}

/**
 * Within a category, group by subcategory (domain similarity)
 */
export function groupBySubcategory(tabs: Tab[]): Tab[][] {
  const domainGroups = new Map<string, Tab[]>();
  
  tabs.forEach(tab => {
    const domain = tab.domain;
    let groupKey = domain;
    
    // Group similar domains together
    if (domain.includes('github.com')) {
      // Extract repo name for GitHub
      const match = tab.url.match(/github\.com\/([^\/]+\/[^\/]+)/);
      groupKey = match ? `github-${match[1]}` : 'github-other';
    } else if (domain.includes('stackoverflow.com')) {
      groupKey = 'stackoverflow';
    } else if (domain.includes('youtube.com')) {
      // Could group by channel, but for now just youtube
      groupKey = 'youtube';
    } else {
      // For other domains, group by base domain
      groupKey = domain.split('.').slice(-2).join('.');
    }
    
    if (!domainGroups.has(groupKey)) {
      domainGroups.set(groupKey, []);
    }
    domainGroups.get(groupKey)!.push(tab);
  });
  
  // Return groups, filtering out single tabs unless it's a significant tab
  return Array.from(domainGroups.values()).filter(group => 
    group.length >= 2 || isSingleTabSignificant(group[0])
  );
}

/**
 * Determine if a single tab is significant enough for its own project
 */
function isSingleTabSignificant(tab: Tab): boolean {
  // Long, detailed titles suggest important content
  if (tab.title.length > 60) return true;
  
  // Certain domains are always significant
  const significantDomains = ['github.com', 'docs.', 'documentation'];
  if (significantDomains.some(d => tab.domain.includes(d))) return true;
  
  return false;
}

/**
 * Generate a smart project title based on tabs
 */
export function generateProjectTitle(tabs: Tab[], category: TabCategory): string {
  if (tabs.length === 0) return 'Empty Project';
  if (tabs.length === 1) return tabs[0].title;
  
  const domain = tabs[0].domain;
  
  // Category-specific title generation
  switch (category) {
    case 'Shopping':
      return generateShoppingTitle(tabs);
    
    case 'Learning':
      return generateLearningTitle(tabs);
    
    case 'Work':
      return generateWorkTitle(tabs);
    
    case 'Research':
      return generateResearchTitle(tabs);
    
    case 'Entertainment':
      return generateEntertainmentTitle(tabs);
      
    case 'Finance':
      return 'Financial Management';
      
    case 'Travel':
      return 'Travel Planning';
      
    case 'Health':
      return 'Health & Wellness';
      
    case 'Productivity':
      return 'Productivity Tools';
      
    default:
      return `${domain} Collection`;
  }
}

function generateShoppingTitle(tabs: Tab[]): string {
  const items = tabs.map(t => extractProductName(t.title));
  if (items.length <= 2) {
    return items.join(' & ');
  }
  return 'Shopping List';
}

function generateLearningTitle(tabs: Tab[]): string {
  const topic = extractTopic(tabs);
  return topic ? `Learning ${topic}` : 'Learning Resources';
}

function generateWorkTitle(tabs: Tab[]): string {
  if (tabs[0].domain.includes('github')) {
    return 'Code Repository Work';
  }
  if (tabs[0].domain.includes('stackoverflow')) {
    return 'Development Q&A';
  }
  const topic = extractTopic(tabs);
  return topic ? `${topic} Development` : 'Work Project';
}

function generateResearchTitle(tabs: Tab[]): string {
  const topic = extractTopic(tabs);
  return topic ? `${topic} Research` : 'Research Collection';
}

function generateEntertainmentTitle(tabs: Tab[]): string {
  if (tabs[0].domain.includes('youtube')) {
    return 'Video Playlist';
  }
  if (tabs[0].domain.includes('twitter') || tabs[0].domain.includes('x.com')) {
    return 'Social Media';
  }
  return 'Entertainment';
}

/**
 * Extract main topic from tab titles using keyword frequency
 */
function extractTopic(tabs: Tab[]): string | null {
  const keywords = new Map<string, number>();
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'from', 'how', 'what', 'when', 'where', 'why', 'tutorial', 'guide', 'learn', 'course']);
  
  tabs.forEach(tab => {
    const words = tab.title.toLowerCase().split(/\s+/);
    words.forEach(word => {
      word = word.replace(/[^a-z0-9]/g, '');
      if (word.length > 3 && !stopWords.has(word)) {
        keywords.set(word, (keywords.get(word) || 0) + 1);
      }
    });
  });
  
  // Find most common keyword that appears in at least 30% of tabs
  const threshold = Math.ceil(tabs.length * 0.3);
  const topKeyword = Array.from(keywords.entries())
    .filter(([_, count]) => count >= threshold)
    .sort((a, b) => b[1] - a[1])[0];
  
  if (topKeyword) {
    return capitalize(topKeyword[0]);
  }
  
  return null;
}

/**
 * Extract product name from shopping tab title
 */
function extractProductName(title: string): string {
  // Remove common e-commerce fluff
  const cleaned = title
    .replace(/Amazon\.com\s*:\s*/i, '')
    .replace(/\s*-\s*Amazon\.com$/i, '')
    .replace(/\s*\|\s*eBay$/i, '')
    .replace(/Buy\s+/i, '')
    .replace(/\s*-\s*Free Shipping/i, '')
    .trim();
  
  // Take first meaningful part (before dash or pipe)
  const parts = cleaned.split(/\s+[-|]\s+/);
  return parts[0].substring(0, 50);
}

/**
 * Capitalize first letter
 */
function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/**
 * Get emoji for category
 */
export function getCategoryEmoji(category: TabCategory): string {
  return CATEGORY_PATTERNS[category]?.emoji || '📁';
}

/**
 * Get friendly description for category
 */
export function getCategoryDescription(category: TabCategory): string {
  const descriptions: Record<TabCategory, string> = {
    Shopping: 'Items you\'re considering purchasing',
    Learning: 'Educational content and tutorials',
    Work: 'Professional development and documentation',
    Research: 'Information gathering and exploration',
    Entertainment: 'Videos, social media, and leisure',
    Finance: 'Banking and financial management',
    Travel: 'Trip planning and bookings',
    Health: 'Health and wellness resources',
    Productivity: 'Tools and utilities',
  };
  
  return descriptions[category] || 'Miscellaneous tabs';
}




