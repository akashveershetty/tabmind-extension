// Background script for TabMind extension
// Handles tab capture, AI categorization, and storage management

class TabMindBackground {
  constructor() {
    this.initializeStorage();
    this.setupEventListeners();
  }

  async initializeStorage() {
    // Initialize IndexedDB for persistent storage
    const db = await this.openDatabase();
    console.log('TabMind: Storage initialized');
  }

  openDatabase() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('TabMindDB', 1);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create object stores
        if (!db.objectStoreNames.contains('tabs')) {
          const tabStore = db.createObjectStore('tabs', { keyPath: 'id' });
          tabStore.createIndex('category', 'category', { unique: false });
          tabStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
        }
        
        if (!db.objectStoreNames.contains('categories')) {
          const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoryStore.createIndex('name', 'name', { unique: true });
        }
        
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };
    });
  }

  setupEventListeners() {
    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true; // Keep message channel open for async response
    });

    // Listen for tab updates
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
      if (changeInfo.status === 'complete' && tab.url) {
        this.updateTabData(tab);
      }
    });

    // Listen for tab removal
    chrome.tabs.onRemoved.addListener((tabId) => {
      this.removeTabData(tabId);
    });
  }

  async handleMessage(request, sender, sendResponse) {
    try {
      switch (request.action) {
        case 'captureTabs':
          const tabs = await this.captureAllTabs();
          sendResponse({ success: true, tabs });
          break;
          
        case 'categorizeTabs':
          const categorizedTabs = await this.categorizeTabs(request.tabs);
          sendResponse({ success: true, tabs: categorizedTabs });
          break;
          
        case 'saveTabs':
          await this.saveTabs(request.tabs);
          sendResponse({ success: true });
          break;
          
        case 'loadTabs':
          const savedTabs = await this.loadTabs();
          sendResponse({ success: true, tabs: savedTabs });
          break;
          
        case 'openTab':
          await this.openTab(request.tabId);
          sendResponse({ success: true });
          break;
          
        case 'closeTab':
          await this.closeTab(request.tabId);
          sendResponse({ success: true });
          break;
          
        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('TabMind Background Error:', error);
      sendResponse({ success: false, error: error.message });
    }
  }

  async captureAllTabs() {
    try {
      const tabs = await chrome.tabs.query({});
      
      const tabData = tabs.map(tab => ({
        id: tab.id,
        title: tab.title,
        url: tab.url,
        favicon: tab.favIconUrl || this.getDefaultFavicon(tab.url),
        domain: this.extractDomain(tab.url),
        active: tab.active,
        pinned: tab.pinned,
        windowId: tab.windowId,
        index: tab.index,
        category: 'Uncategorized',
        tags: [],
        notes: '',
        priority: 'normal',
        lastAccessed: Date.now()
      }));

      return tabData;
    } catch (error) {
      console.error('Error capturing tabs:', error);
      throw error;
    }
  }

  extractDomain(url) {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname.replace('www.', '');
    } catch {
      return 'unknown';
    }
  }

  getDefaultFavicon(url) {
    try {
      const domain = this.extractDomain(url);
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
      return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23666"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>';
    }
  }

  async categorizeTabs(tabs) {
    // AI-powered categorization logic
    const categorizedTabs = tabs.map(tab => {
      const category = this.inferCategory(tab);
      const tags = this.generateTags(tab);
      
      return {
        ...tab,
        category,
        tags,
        priority: this.determinePriority(tab, tags)
      };
    });

    return categorizedTabs;
  }

  inferCategory(tab) {
    const { title, url, domain } = tab;
    const text = `${title} ${url}`.toLowerCase();

    // Work-related keywords
    if (this.matchesKeywords(text, [
      'slack', 'teams', 'zoom', 'meet', 'calendar', 'gmail', 'outlook',
      'jira', 'asana', 'trello', 'notion', 'confluence', 'github', 'gitlab',
      'linkedin', 'indeed', 'glassdoor', 'workday', 'hr', 'payroll'
    ])) {
      return 'Work';
    }

    // Learning keywords
    if (this.matchesKeywords(text, [
      'coursera', 'udemy', 'edx', 'khan', 'youtube', 'tutorial', 'course',
      'learn', 'study', 'education', 'academy', 'university', 'college',
      'documentation', 'stackoverflow', 'medium', 'dev.to', 'blog'
    ])) {
      return 'Learning';
    }

    // Shopping keywords
    if (this.matchesKeywords(text, [
      'amazon', 'ebay', 'shopify', 'etsy', 'walmart', 'target', 'best buy',
      'shopping', 'buy', 'purchase', 'cart', 'checkout', 'store', 'mall'
    ])) {
      return 'Shopping';
    }

    // Parenting keywords
    if (this.matchesKeywords(text, [
      'baby', 'toddler', 'kids', 'parenting', 'daycare', 'school', 'toys',
      'childcare', 'family', 'mom', 'dad', 'pregnancy', 'babycenter'
    ])) {
      return 'Parenting';
    }

    // Travel keywords
    if (this.matchesKeywords(text, [
      'booking', 'expedia', 'airbnb', 'hotels', 'flight', 'travel', 'trip',
      'vacation', 'airline', 'hotel', 'resort', 'destination', 'tourism'
    ])) {
      return 'Travel';
    }

    // Social/Entertainment
    if (this.matchesKeywords(text, [
      'facebook', 'instagram', 'twitter', 'tiktok', 'snapchat', 'reddit',
      'netflix', 'youtube', 'spotify', 'twitch', 'discord', 'social'
    ])) {
      return 'Social';
    }

    return 'Uncategorized';
  }

  matchesKeywords(text, keywords) {
    return keywords.some(keyword => text.includes(keyword));
  }

  generateTags(tab) {
    const { title, url, domain } = tab;
    const text = `${title} ${url}`.toLowerCase();
    const tags = [];

    // Priority tags
    if (this.matchesKeywords(text, ['urgent', 'asap', 'deadline', 'due', 'important'])) {
      tags.push('urgent');
    }

    if (this.matchesKeywords(text, ['meeting', 'call', 'interview', 'presentation'])) {
      tags.push('meeting');
    }

    if (this.matchesKeywords(text, ['learn', 'study', 'tutorial', 'course', 'education'])) {
      tags.push('knowledge-building');
    }

    if (this.matchesKeywords(text, ['money', 'finance', 'budget', 'investment', 'banking'])) {
      tags.push('financial-planning');
    }

    if (this.matchesKeywords(text, ['daycare', 'school', 'childcare', 'kids', 'family'])) {
      tags.push('family-planning');
    }

    if (this.matchesKeywords(text, ['news', 'article', 'blog', 'read', 'information'])) {
      tags.push('reading');
    }

    if (this.matchesKeywords(text, ['project', 'task', 'todo', 'work', 'assignment'])) {
      tags.push('project-work');
    }

    return tags;
  }

  determinePriority(tab, tags) {
    if (tags.includes('urgent')) return 'high';
    if (tags.includes('meeting') || tags.includes('deadline')) return 'high';
    if (tags.includes('financial-planning') || tags.includes('family-planning')) return 'medium';
    return 'normal';
  }

  async saveTabs(tabs) {
    const db = await this.openDatabase();
    const transaction = db.transaction(['tabs'], 'readwrite');
    const store = transaction.objectStore('tabs');

    // Clear existing tabs
    await store.clear();

    // Save new tabs
    for (const tab of tabs) {
      await store.add(tab);
    }
  }

  async loadTabs() {
    const db = await this.openDatabase();
    const transaction = db.transaction(['tabs'], 'readonly');
    const store = transaction.objectStore('tabs');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async openTab(tabId) {
    try {
      await chrome.tabs.update(tabId, { active: true });
      await chrome.windows.update((await chrome.tabs.get(tabId)).windowId, { focused: true });
    } catch (error) {
      console.error('Error opening tab:', error);
    }
  }

  async closeTab(tabId) {
    try {
      await chrome.tabs.remove(tabId);
    } catch (error) {
      console.error('Error closing tab:', error);
    }
  }

  async updateTabData(tab) {
    // Update tab data when tab changes
    const db = await this.openDatabase();
    const transaction = db.transaction(['tabs'], 'readwrite');
    const store = transaction.objectStore('tabs');
    
    const existingTab = await store.get(tab.id);
    if (existingTab) {
      existingTab.title = tab.title;
      existingTab.url = tab.url;
      existingTab.lastAccessed = Date.now();
      await store.put(existingTab);
    }
  }

  async removeTabData(tabId) {
    // Remove tab data when tab is closed
    const db = await this.openDatabase();
    const transaction = db.transaction(['tabs'], 'readwrite');
    const store = transaction.objectStore('tabs');
    await store.delete(tabId);
  }
}

// Initialize the background service
new TabMindBackground();
