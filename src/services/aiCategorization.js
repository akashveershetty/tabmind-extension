// AI-powered categorization and tagging service
// This service provides intelligent categorization and tagging for tabs

class AICategorizationService {
  constructor() {
    this.categories = [
      { id: 'work', name: 'Work', color: '#f59e0b', keywords: [] },
      { id: 'learning', name: 'Learning', color: '#10b981', keywords: [] },
      { id: 'shopping', name: 'Shopping', color: '#8b5cf6', keywords: [] },
      { id: 'parenting', name: 'Parenting', color: '#f97316', keywords: [] },
      { id: 'travel', name: 'Travel', color: '#06b6d4', keywords: [] },
      { id: 'social', name: 'Social', color: '#ec4899', keywords: [] },
      { id: 'finance', name: 'Finance', color: '#84cc16', keywords: [] },
      { id: 'health', name: 'Health', color: '#ef4444', keywords: [] },
      { id: 'entertainment', name: 'Entertainment', color: '#a855f7', keywords: [] },
      { id: 'uncategorized', name: 'Uncategorized', color: '#6b7280', keywords: [] }
    ];

    this.tags = [
      { id: 'urgent', name: 'Urgent', color: '#ef4444', priority: 'high' },
      { id: 'important', name: 'Important', color: '#f59e0b', priority: 'high' },
      { id: 'meeting', name: 'Meeting', color: '#3b82f6', priority: 'high' },
      { id: 'deadline', name: 'Deadline', color: '#dc2626', priority: 'high' },
      { id: 'knowledge-building', name: 'Knowledge Building', color: '#10b981', priority: 'medium' },
      { id: 'financial-planning', name: 'Financial Planning', color: '#84cc16', priority: 'medium' },
      { id: 'family-planning', name: 'Family Planning', color: '#f97316', priority: 'medium' },
      { id: 'reading', name: 'Reading', color: '#6366f1', priority: 'low' },
      { id: 'project-work', name: 'Project Work', color: '#8b5cf6', priority: 'medium' },
      { id: 'research', name: 'Research', color: '#06b6d4', priority: 'medium' },
      { id: 'shopping', name: 'Shopping', color: '#ec4899', priority: 'low' },
      { id: 'entertainment', name: 'Entertainment', color: '#a855f7', priority: 'low' }
    ];

    this.initializeKeywords();
  }

  initializeKeywords() {
    // Work-related keywords
    this.categories[0].keywords = [
      'slack', 'teams', 'zoom', 'meet', 'calendar', 'gmail', 'outlook',
      'jira', 'asana', 'trello', 'notion', 'confluence', 'github', 'gitlab',
      'linkedin', 'indeed', 'glassdoor', 'workday', 'hr', 'payroll',
      'office', 'workplace', 'business', 'corporate', 'enterprise',
      'project', 'task', 'assignment', 'deadline', 'meeting', 'conference'
    ];

    // Learning keywords
    this.categories[1].keywords = [
      'coursera', 'udemy', 'edx', 'khan', 'youtube', 'tutorial', 'course',
      'learn', 'study', 'education', 'academy', 'university', 'college',
      'documentation', 'stackoverflow', 'medium', 'dev.to', 'blog',
      'training', 'certification', 'skill', 'knowledge', 'research',
      'book', 'article', 'guide', 'manual', 'reference'
    ];

    // Shopping keywords
    this.categories[2].keywords = [
      'amazon', 'ebay', 'shopify', 'etsy', 'walmart', 'target', 'best buy',
      'shopping', 'buy', 'purchase', 'cart', 'checkout', 'store', 'mall',
      'price', 'deal', 'sale', 'discount', 'coupon', 'product', 'item',
      'order', 'shipping', 'delivery', 'payment', 'billing'
    ];

    // Parenting keywords
    this.categories[3].keywords = [
      'baby', 'toddler', 'kids', 'parenting', 'daycare', 'school', 'toys',
      'childcare', 'family', 'mom', 'dad', 'pregnancy', 'babycenter',
      'child', 'children', 'parent', 'family', 'nursery', 'kindergarten',
      'education', 'development', 'growth', 'health', 'safety'
    ];

    // Travel keywords
    this.categories[4].keywords = [
      'booking', 'expedia', 'airbnb', 'hotels', 'flight', 'travel', 'trip',
      'vacation', 'airline', 'hotel', 'resort', 'destination', 'tourism',
      'ticket', 'reservation', 'itinerary', 'passport', 'visa', 'luggage',
      'airport', 'train', 'bus', 'car rental', 'cruise', 'adventure'
    ];

    // Social keywords
    this.categories[5].keywords = [
      'facebook', 'instagram', 'twitter', 'tiktok', 'snapchat', 'reddit',
      'netflix', 'youtube', 'spotify', 'twitch', 'discord', 'social',
      'chat', 'message', 'post', 'share', 'like', 'follow', 'friend',
      'community', 'group', 'forum', 'discussion', 'comment'
    ];

    // Finance keywords
    this.categories[6].keywords = [
      'bank', 'banking', 'credit', 'debit', 'loan', 'mortgage', 'investment',
      'finance', 'money', 'budget', 'expense', 'income', 'tax', 'insurance',
      'retirement', 'savings', 'account', 'payment', 'transaction', 'financial'
    ];

    // Health keywords
    this.categories[7].keywords = [
      'health', 'medical', 'doctor', 'hospital', 'clinic', 'pharmacy',
      'medicine', 'treatment', 'therapy', 'fitness', 'exercise', 'wellness',
      'diet', 'nutrition', 'mental health', 'counseling', 'therapy'
    ];

    // Entertainment keywords
    this.categories[8].keywords = [
      'movie', 'film', 'tv', 'television', 'show', 'series', 'episode',
      'music', 'song', 'album', 'artist', 'concert', 'game', 'gaming',
      'sport', 'sports', 'news', 'magazine', 'book', 'novel', 'story'
    ];
  }

  async categorizeTab(tab) {
    const { title, url, domain } = tab;
    const text = `${title} ${url} ${domain}`.toLowerCase();
    
    // Find the best matching category
    let bestCategory = this.categories[this.categories.length - 1]; // Default to uncategorized
    let bestScore = 0;

    for (const category of this.categories.slice(0, -1)) { // Exclude uncategorized
      const score = this.calculateCategoryScore(text, category.keywords);
      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
      }
    }

    // Generate tags based on content analysis
    const tags = this.generateTags(tab, text);
    
    // Determine priority based on tags and content
    const priority = this.determinePriority(tab, tags);

    return {
      ...tab,
      category: bestCategory.id,
      categoryName: bestCategory.name,
      categoryColor: bestCategory.color,
      tags,
      priority,
      confidence: bestScore
    };
  }

  calculateCategoryScore(text, keywords) {
    let score = 0;
    const words = text.split(/\s+/);
    
    for (const keyword of keywords) {
      if (words.some(word => word.includes(keyword))) {
        score += 1;
      }
    }
    
    // Normalize score based on text length
    return score / Math.max(words.length, 1);
  }

  generateTags(tab, text) {
    const tags = [];
    const { title, url } = tab;

    // Priority-based tags
    if (this.matchesKeywords(text, ['urgent', 'asap', 'immediately', 'now'])) {
      tags.push('urgent');
    }

    if (this.matchesKeywords(text, ['important', 'critical', 'priority', 'essential'])) {
      tags.push('important');
    }

    if (this.matchesKeywords(text, ['meeting', 'call', 'interview', 'presentation', 'demo'])) {
      tags.push('meeting');
    }

    if (this.matchesKeywords(text, ['deadline', 'due', 'expires', 'expiry', 'end date'])) {
      tags.push('deadline');
    }

    // Content-based tags
    if (this.matchesKeywords(text, ['learn', 'study', 'tutorial', 'course', 'education', 'training'])) {
      tags.push('knowledge-building');
    }

    if (this.matchesKeywords(text, ['money', 'finance', 'budget', 'investment', 'banking', 'financial'])) {
      tags.push('financial-planning');
    }

    if (this.matchesKeywords(text, ['daycare', 'school', 'childcare', 'kids', 'family', 'parenting'])) {
      tags.push('family-planning');
    }

    if (this.matchesKeywords(text, ['news', 'article', 'blog', 'read', 'information', 'report'])) {
      tags.push('reading');
    }

    if (this.matchesKeywords(text, ['project', 'task', 'todo', 'work', 'assignment', 'job'])) {
      tags.push('project-work');
    }

    if (this.matchesKeywords(text, ['research', 'investigate', 'analysis', 'study', 'explore'])) {
      tags.push('research');
    }

    if (this.matchesKeywords(text, ['buy', 'purchase', 'shop', 'shopping', 'store', 'product'])) {
      tags.push('shopping');
    }

    if (this.matchesKeywords(text, ['movie', 'music', 'game', 'entertainment', 'fun', 'leisure'])) {
      tags.push('entertainment');
    }

    return [...new Set(tags)]; // Remove duplicates
  }

  matchesKeywords(text, keywords) {
    return keywords.some(keyword => text.includes(keyword));
  }

  determinePriority(tab, tags) {
    // High priority tags
    if (tags.some(tag => ['urgent', 'deadline', 'meeting'].includes(tag))) {
      return 'high';
    }

    // Medium priority tags
    if (tags.some(tag => ['important', 'financial-planning', 'family-planning', 'project-work'].includes(tag))) {
      return 'medium';
    }

    // Check for time-sensitive indicators
    const text = `${tab.title} ${tab.url}`.toLowerCase();
    if (this.matchesKeywords(text, ['today', 'tomorrow', 'this week', 'asap'])) {
      return 'high';
    }

    return 'normal';
  }

  async categorizeMultipleTabs(tabs) {
    const categorizedTabs = [];
    
    for (const tab of tabs) {
      const categorizedTab = await this.categorizeTab(tab);
      categorizedTabs.push(categorizedTab);
    }

    return categorizedTabs;
  }

  getCategoryById(id) {
    return this.categories.find(cat => cat.id === id) || this.categories[this.categories.length - 1];
  }

  getTagById(id) {
    return this.tags.find(tag => tag.id === id);
  }

  getAllCategories() {
    return this.categories;
  }

  getAllTags() {
    return this.tags;
  }

  // Advanced categorization using content analysis
  async advancedCategorize(tab, contentAnalysis) {
    const baseCategorization = await this.categorizeTab(tab);
    
    // Enhance categorization based on content analysis
    if (contentAnalysis) {
      const { contentType, topics, sentiment, complexity } = contentAnalysis;
      
      // Adjust category based on content type
      if (contentType === 'code' && baseCategorization.category === 'uncategorized') {
        baseCategorization.category = 'learning';
        baseCategorization.categoryName = 'Learning';
        baseCategorization.categoryColor = '#10b981';
      }
      
      if (contentType === 'ecommerce' && baseCategorization.category === 'uncategorized') {
        baseCategorization.category = 'shopping';
        baseCategorization.categoryName = 'Shopping';
        baseCategorization.categoryColor = '#8b5cf6';
      }
      
      // Add topic-based tags
      if (topics.includes('technology')) {
        baseCategorization.tags.push('research');
      }
      
      if (topics.includes('business')) {
        baseCategorization.tags.push('project-work');
      }
      
      // Adjust priority based on complexity and sentiment
      if (complexity === 'high' && sentiment === 'positive') {
        baseCategorization.tags.push('knowledge-building');
      }
    }
    
    return baseCategorization;
  }
}

export default AICategorizationService;
