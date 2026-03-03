// Service to interact with Chrome Tabs API
import { Tab } from '../types';

/**
 * Fetch all open tabs from the browser
 */
export async function fetchBrowserTabs(): Promise<Tab[]> {
  try {
    // Check if we're in a browser extension context
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const chromeTabs = await chrome.tabs.query({});
      
      return chromeTabs.map((tab) => ({
        id: tab.id?.toString() || Date.now().toString(),
        title: tab.title || 'Untitled',
        url: tab.url || '',
        domain: extractDomain(tab.url || ''),
        lastAccessed: new Date(tab.lastAccessed || Date.now()),
        favicon: tab.favIconUrl,
      }));
    }
    
    // Fallback for development (when not running as extension)
    console.warn('Chrome Tabs API not available. Running in dev mode.');
    return [];
  } catch (error) {
    console.error('Error fetching browser tabs:', error);
    return [];
  }
}

/**
 * Extract domain from URL
 */
function extractDomain(url: string): string {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return 'Unknown';
  }
}

/**
 * Get tabs from a specific window
 */
export async function fetchTabsFromWindow(windowId: number): Promise<Tab[]> {
  try {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const chromeTabs = await chrome.tabs.query({ windowId });
      
      return chromeTabs.map((tab) => ({
        id: tab.id?.toString() || Date.now().toString(),
        title: tab.title || 'Untitled',
        url: tab.url || '',
        domain: extractDomain(tab.url || ''),
        lastAccessed: new Date(tab.lastAccessed || Date.now()),
        favicon: tab.favIconUrl,
      }));
    }
    return [];
  } catch (error) {
    console.error('Error fetching tabs from window:', error);
    return [];
  }
}

/**
 * Get the current active tab
 */
export async function getCurrentTab(): Promise<Tab | null> {
  try {
    if (typeof chrome !== 'undefined' && chrome.tabs) {
      const [activeTab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (activeTab) {
        return {
          id: activeTab.id?.toString() || Date.now().toString(),
          title: activeTab.title || 'Untitled',
          url: activeTab.url || '',
          domain: extractDomain(activeTab.url || ''),
          lastAccessed: new Date(activeTab.lastAccessed || Date.now()),
          favicon: activeTab.favIconUrl,
        };
      }
    }
    return null;
  } catch (error) {
    console.error('Error fetching current tab:', error);
    return null;
  }
}

/**
 * Listen for tab updates
 */
export function onTabUpdated(callback: (tab: Tab) => void): void {
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.onUpdated) {
    chrome.tabs.onUpdated.addListener((tabId, changeInfo, chromeTab) => {
      if (changeInfo.status === 'complete' && chromeTab.url) {
        const tab: Tab = {
          id: tabId.toString(),
          title: chromeTab.title || 'Untitled',
          url: chromeTab.url,
          domain: extractDomain(chromeTab.url),
          lastAccessed: new Date(),
          favicon: chromeTab.favIconUrl,
        };
        callback(tab);
      }
    });
  }
}

/**
 * Check if we're running in extension context
 */
export function isExtensionContext(): boolean {
  return typeof chrome !== 'undefined' && 
         chrome.tabs !== undefined &&
         chrome.runtime !== undefined;
}




