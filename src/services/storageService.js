// Storage service for persistent data management
// Handles IndexedDB operations for tabs, categories, and settings

class StorageService {
  constructor() {
    this.dbName = 'TabMindDB';
    this.version = 1;
    this.db = null;
  }

  async initialize() {
    if (this.db) return this.db;
    
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);
      
      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };
      
      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Create tabs store
        if (!db.objectStoreNames.contains('tabs')) {
          const tabStore = db.createObjectStore('tabs', { keyPath: 'id' });
          tabStore.createIndex('category', 'category', { unique: false });
          tabStore.createIndex('tags', 'tags', { unique: false, multiEntry: true });
          tabStore.createIndex('priority', 'priority', { unique: false });
          tabStore.createIndex('lastAccessed', 'lastAccessed', { unique: false });
        }
        
        // Create categories store
        if (!db.objectStoreNames.contains('categories')) {
          const categoryStore = db.createObjectStore('categories', { keyPath: 'id' });
          categoryStore.createIndex('name', 'name', { unique: true });
        }
        
        // Create settings store
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
        
        // Create notes store
        if (!db.objectStoreNames.contains('notes')) {
          db.createObjectStore('notes', { keyPath: 'tabId' });
        }
      };
    });
  }

  async getDB() {
    if (!this.db) {
      await this.initialize();
    }
    return this.db;
  }

  // Tab operations
  async saveTabs(tabs) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readwrite');
    const store = transaction.objectStore('tabs');
    
    // Clear existing tabs
    await store.clear();
    
    // Save new tabs
    for (const tab of tabs) {
      await store.add(tab);
    }
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async loadTabs() {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readonly');
    const store = transaction.objectStore('tabs');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async updateTab(tab) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readwrite');
    const store = transaction.objectStore('tabs');
    
    return new Promise((resolve, reject) => {
      const request = store.put(tab);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteTab(tabId) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readwrite');
    const store = transaction.objectStore('tabs');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(tabId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getTabsByCategory(category) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readonly');
    const store = transaction.objectStore('tabs');
    const index = store.index('category');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(category);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getTabsByTag(tag) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readonly');
    const store = transaction.objectStore('tabs');
    const index = store.index('tags');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(tag);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getTabsByPriority(priority) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readonly');
    const store = transaction.objectStore('tabs');
    const index = store.index('priority');
    
    return new Promise((resolve, reject) => {
      const request = index.getAll(priority);
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Category operations
  async saveCategories(categories) {
    const db = await this.getDB();
    const transaction = db.transaction(['categories'], 'readwrite');
    const store = transaction.objectStore('categories');
    
    // Clear existing categories
    await store.clear();
    
    // Save new categories
    for (const category of categories) {
      await store.add(category);
    }
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }

  async loadCategories() {
    const db = await this.getDB();
    const transaction = db.transaction(['categories'], 'readonly');
    const store = transaction.objectStore('categories');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async addCategory(category) {
    const db = await this.getDB();
    const transaction = db.transaction(['categories'], 'readwrite');
    const store = transaction.objectStore('categories');
    
    return new Promise((resolve, reject) => {
      const request = store.add(category);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async updateCategory(category) {
    const db = await this.getDB();
    const transaction = db.transaction(['categories'], 'readwrite');
    const store = transaction.objectStore('categories');
    
    return new Promise((resolve, reject) => {
      const request = store.put(category);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteCategory(categoryId) {
    const db = await this.getDB();
    const transaction = db.transaction(['categories'], 'readwrite');
    const store = transaction.objectStore('categories');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(categoryId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Settings operations
  async saveSetting(key, value) {
    const db = await this.getDB();
    const transaction = db.transaction(['settings'], 'readwrite');
    const store = transaction.objectStore('settings');
    
    return new Promise((resolve, reject) => {
      const request = store.put({ key, value });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadSetting(key, defaultValue = null) {
    const db = await this.getDB();
    const transaction = db.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    
    return new Promise((resolve, reject) => {
      const request = store.get(key);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.value : defaultValue);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async loadAllSettings() {
    const db = await this.getDB();
    const transaction = db.transaction(['settings'], 'readonly');
    const store = transaction.objectStore('settings');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => {
        const settings = {};
        request.result.forEach(setting => {
          settings[setting.key] = setting.value;
        });
        resolve(settings);
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Notes operations
  async saveNote(tabId, note) {
    const db = await this.getDB();
    const transaction = db.transaction(['notes'], 'readwrite');
    const store = transaction.objectStore('notes');
    
    return new Promise((resolve, reject) => {
      const request = store.put({ tabId, note, timestamp: Date.now() });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadNote(tabId) {
    const db = await this.getDB();
    const transaction = db.transaction(['notes'], 'readonly');
    const store = transaction.objectStore('notes');
    
    return new Promise((resolve, reject) => {
      const request = store.get(tabId);
      request.onsuccess = () => {
        const result = request.result;
        resolve(result ? result.note : '');
      };
      request.onerror = () => reject(request.error);
    });
  }

  async deleteNote(tabId) {
    const db = await this.getDB();
    const transaction = db.transaction(['notes'], 'readwrite');
    const store = transaction.objectStore('notes');
    
    return new Promise((resolve, reject) => {
      const request = store.delete(tabId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Search operations
  async searchTabs(query) {
    const tabs = await this.loadTabs();
    const searchTerm = query.toLowerCase();
    
    return tabs.filter(tab => 
      tab.title.toLowerCase().includes(searchTerm) ||
      tab.url.toLowerCase().includes(searchTerm) ||
      tab.domain.toLowerCase().includes(searchTerm) ||
      tab.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
      tab.category.toLowerCase().includes(searchTerm)
    );
  }

  // Statistics operations
  async getTabStatistics() {
    const tabs = await this.loadTabs();
    
    const stats = {
      totalTabs: tabs.length,
      categories: {},
      tags: {},
      priorities: {},
      lastUpdated: Date.now()
    };
    
    tabs.forEach(tab => {
      // Category stats
      stats.categories[tab.category] = (stats.categories[tab.category] || 0) + 1;
      
      // Tag stats
      tab.tags.forEach(tag => {
        stats.tags[tag] = (stats.tags[tag] || 0) + 1;
      });
      
      // Priority stats
      stats.priorities[tab.priority] = (stats.priorities[tab.priority] || 0) + 1;
    });
    
    return stats;
  }

  // Export/Import operations
  async exportData() {
    const [tabs, categories, settings, notes] = await Promise.all([
      this.loadTabs(),
      this.loadCategories(),
      this.loadAllSettings(),
      this.loadAllNotes()
    ]);
    
    return {
      tabs,
      categories,
      settings,
      notes,
      exportDate: Date.now(),
      version: this.version
    };
  }

  async importData(data) {
    if (data.tabs) await this.saveTabs(data.tabs);
    if (data.categories) await this.saveCategories(data.categories);
    if (data.settings) {
      for (const [key, value] of Object.entries(data.settings)) {
        await this.saveSetting(key, value);
      }
    }
    if (data.notes) {
      for (const note of data.notes) {
        await this.saveNote(note.tabId, note.note);
      }
    }
  }

  async loadAllNotes() {
    const db = await this.getDB();
    const transaction = db.transaction(['notes'], 'readonly');
    const store = transaction.objectStore('notes');
    
    return new Promise((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  // Cleanup operations
  async clearAllData() {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs', 'categories', 'settings', 'notes'], 'readwrite');
    
    await transaction.objectStore('tabs').clear();
    await transaction.objectStore('categories').clear();
    await transaction.objectStore('settings').clear();
    await transaction.objectStore('notes').clear();
    
    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export default StorageService;
