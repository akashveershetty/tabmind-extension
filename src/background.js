import AnalyticsService from './services/analyticsService';
import StorageService from './services/storageService';

class TabMindBackground {
  constructor() {
    this.storage = new StorageService();
    this.setupSidePanel();
    this.setupEventListeners();
    this.setupAnalytics();

    // Eagerly initialize storage to handle upgrades early
    this.storage.initialize().catch(err => {
      console.error('[Background] Failed to initialize storage:', err);
    });
  }

  setupAnalytics() {
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        AnalyticsService.track('app_install', { version: chrome.runtime.getManifest().version });
        chrome.tabs.create({ url: 'welcome.html' }).catch(err => console.warn('Failed to open welcome tab:', err));
      } else if (details.reason === 'update') {
        AnalyticsService.track('app_update', {
          version: chrome.runtime.getManifest().version,
          previous_version: details.previousVersion
        });
      }
    });
  }

  setupSidePanel() {
    // Enable opening side panel on icon click
    if (chrome.sidePanel && chrome.sidePanel.setPanelBehavior) {
      chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true })
        .catch(error => console.error('Error setting panel behavior:', error));
    }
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
      if (typeof this.removeTabData === 'function') {
        this.removeTabData(tabId).catch(err => console.warn('[Wren AI] Error handling tab removal:', err));
      }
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

        case 'ASSIGN_TAB_INTENT':
          await this.assignTabIntent(request.intent, request.url, request.title);
          AnalyticsService.track('toast_intent_saved', { intent: request.intent });
          sendResponse({ success: true });
          break;

        case 'CHECK_SHOULD_PROMPT_INTENT':
          try {
            const res = await chrome.storage.local.get(['tab_intents', 'dismissed_intents']) || {};
            const intents = res.tab_intents || [];
            const dismissed = res.dismissed_intents || [];
            const url = request.url;
            const hasIntent = intents.some(i => i.url === url);
            const isDismissed = dismissed.includes(url);
            const shouldPrompt = !hasIntent && !isDismissed;
            if (shouldPrompt) {
              AnalyticsService.track('toast_shown');
            }
            sendResponse({ success: true, shouldPrompt });
          } catch (e) {
            sendResponse({ success: true, shouldPrompt: true });
          }
          break;

        case 'DISMISS_TAB_INTENT':
          try {
            const res = await chrome.storage.local.get('dismissed_intents') || {};
            const dismissed = res.dismissed_intents || [];
            if (!dismissed.includes(request.url)) {
              dismissed.push(request.url);
              await chrome.storage.local.set({ dismissed_intents: dismissed });
            }
            AnalyticsService.track('toast_dismissed');
            sendResponse({ success: true });
          } catch (e) {
            sendResponse({ success: false });
          }
          break;

        case 'saveTabs':
          await this.saveTabs(request.tabs);
          // Check P2 setting: auto close original tabs if enabled
          if (chrome.storage?.local) {
            chrome.storage.local.get('auto_close_grouped_tabs', (res) => {
              if (res.auto_close_grouped_tabs && Array.isArray(request.tabs)) {
                const tabIdsToClose = request.tabs.map(t => t.id).filter(Boolean);
                if (tabIdsToClose.length > 0) {
                  chrome.tabs.remove(tabIdsToClose).catch(err => console.warn('Auto close tabs failed:', err));
                }
              }
            });
          }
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
          this.closeTab(request.tabId).then(() => {
            sendResponse({ success: true });
          }).catch(error => {
            sendResponse({ success: false, error: error.message });
          });
          return true;

        case 'closeAllTabs':
          this.closeAllTabs(request.exceptIds || []).then(() => {
            sendResponse({ success: true });
          }).catch(error => {
            sendResponse({ success: false, error: error.message });
          });
          return true;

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
    return this.storage.saveTabs(tabs);
  }

  async loadTabs() {
    return this.storage.loadTabs();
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
      throw error;
    }
  }

  async closeAllTabs(exceptIds = []) {
    try {
      const tabs = await chrome.tabs.query({ currentWindow: true });
      // Filter out active tab (the extension itself if open as tab) or specified IDs
      // Also keep at least one new tab to prevent window closing if desired, 
      // but usually "Close All" implies closing the window unless it's a side panel.
      // Since we operate in Side Panel, closing tabs won't close the side panel unless the window closes.
      // For safety, let's open a new tab if we are closing everything.

      const tabsToClose = tabs.filter(t => !exceptIds.includes(t.id));

      if (tabsToClose.length === tabs.length) {
        await chrome.tabs.create({}); // Create a new empty tab so window doesn't close
      }

      const idsToClose = tabsToClose.map(t => t.id);
      await chrome.tabs.remove(idsToClose);
    } catch (error) {
      console.error('Error closing all tabs:', error);
      throw error;
    }
  }

  async updateTabData(tab) {
    // Update tab data when tab changes
    const existingTab = await this.storage.getTab(tab.id);

    if (existingTab) {
      existingTab.title = tab.title;
      existingTab.url = tab.url;
      existingTab.lastAccessed = Date.now();
      await this.storage.updateTab(existingTab);
    }
  }

  async removeTabData(tabId) {
    try {
      if (this.storage && typeof this.storage.deleteTab === 'function') {
        await this.storage.deleteTab(tabId);
      }
    } catch (err) {
      console.warn('[Wren AI] Error removing tab data for tabId:', tabId, err);
    }
  }

  async assignTabIntent(intent, url, title) {
    try {
      console.log(`[Wren AI] Assigning intent "${intent}" to tab: ${title}`);
      const intentData = { intent, url, title, timestamp: Date.now() };
      if (chrome.storage?.local) {
        const res = await chrome.storage.local.get('tab_intents') || {};
        const intents = res.tab_intents || [];
        intents.push(intentData);
        await chrome.storage.local.set({ tab_intents: intents });
      }

      // Notify sidepanel to automatically re-analyze and create project groups instantly
      chrome.runtime.sendMessage({
        action: 'TAB_INTENT_ASSIGNED',
        intent,
        url,
        title
      }).catch(() => {
        // Ignore error if sidepanel is closed
      });
    } catch (e) {
      console.error('[Wren AI] Error saving tab intent:', e);
    }
  }
}

// Initialize the background service
new TabMindBackground();

