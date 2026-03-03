// Storage service for persistent data management
// Handles IndexedDB operations for tabs, categories, and settings

class StorageService {
  static instance = null;

  constructor() {
    if (StorageService.instance) {
      return StorageService.instance;
    }
    this.dbName = 'TabMindDB';
    this.version = 7; // Bumped to 7 to ensure all stores (including feedback) are created for existing users
    this.db = null;
    this.initPromise = null;
    StorageService.instance = this;
  }

  close() {
    if (this.db) {
      this.db.close();
      this.db = null;
      this.initPromise = null;
      console.log('[Storage] Database connection closed');
    }
  }

  async initialize() {
    if (this.db) return this.db;
    if (this.initPromise) return this.initPromise;

    console.log(`[Storage] Opening database ${this.dbName} v${this.version}...`);
    this.initPromise = new Promise((resolve, reject) => {
      // Set a timeout to avoid hanging indefinitely
      const timeoutId = setTimeout(() => {
        if (!this.db) {
          console.error('[Storage] Database initialization timed out');
          // Don't reject, just resolve with null so we don't crash everything immediately, 
          // but we should probably let the user know. 
          // Actually, rejecting is better so consumers know it failed.
          reject(new Error('Database initialization timed out. Please restart the extension.'));
          this.initPromise = null;
        }
      }, 5000); // 5 seconds timeout

      const request = indexedDB.open(this.dbName, this.version);

      request.onblocked = () => {
        console.warn('[Storage] Database upgrade blocked! Please close other tabs/windows of this extension.');
        try {
          chrome.runtime.sendMessage({ action: 'db_blocked' }).catch(() => { });
        } catch (e) { }
      };

      request.onerror = () => {
        clearTimeout(timeoutId);
        console.error('[Storage] Database error:', request.error);
        this.initPromise = null;
        reject(request.error);
      };

      request.onsuccess = () => {
        clearTimeout(timeoutId);
        this.db = request.result;
        console.log('[Storage] Database opened successfully');

        this.db.onversionchange = () => {
          console.warn('[Storage] Database version change detected. Closing connection.');
          this.close();
        };

        this.initPromise = null;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        console.log(`[Storage] Upgrading database from ${event.oldVersion} to ${event.newVersion}...`);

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

        // Create sessions store (New in v2)
        if (!db.objectStoreNames.contains('sessions')) {
          const sessionStore = db.createObjectStore('sessions', { keyPath: 'id' });
          sessionStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // Create projects store (v3)
        if (!db.objectStoreNames.contains('projects')) {
          const projectStore = db.createObjectStore('projects', { keyPath: 'id' });
          projectStore.createIndex('lastActive', 'lastActive', { unique: false });
        }

        // Create corrections store (v4)
        if (!db.objectStoreNames.contains('corrections')) {
          const correctionStore = db.createObjectStore('corrections', { keyPath: 'id', autoIncrement: true });
          correctionStore.createIndex('type', 'type', { unique: false });
          correctionStore.createIndex('timestamp', 'timestamp', { unique: false });
        }

        // Create feedback store (v5)
        if (!db.objectStoreNames.contains('feedback')) {
          const feedbackStore = db.createObjectStore('feedback', { keyPath: 'id', autoIncrement: true });
          feedbackStore.createIndex('projectId', 'projectId', { unique: false });
          feedbackStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
    return this.initPromise;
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
  async getTab(tabId) {
    const db = await this.getDB();
    const transaction = db.transaction(['tabs'], 'readonly');
    const store = transaction.objectStore('tabs');

    return new Promise((resolve, reject) => {
      const request = store.get(tabId);
      request.onsuccess = () => resolve(request.result);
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

  // Session operations
  async saveSession(session) {
    const db = await this.getDB();
    const transaction = db.transaction(['sessions'], 'readwrite');
    const store = transaction.objectStore('sessions');

    return new Promise((resolve, reject) => {
      const request = store.put(session);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadSessions() {
    const db = await this.getDB();
    const transaction = db.transaction(['sessions'], 'readonly');
    const store = transaction.objectStore('sessions');
    const index = store.index('createdAt');

    return new Promise((resolve, reject) => {
      const request = index.getAll();
      request.onsuccess = () => {
        // Sort by createdAt desc
        const sessions = request.result || [];
        resolve(sessions.sort((a, b) => b.createdAt - a.createdAt));
      };
      request.onerror = () => reject(request.error);
    });
  }

  async deleteSession(sessionId) {
    const db = await this.getDB();
    const transaction = db.transaction(['sessions'], 'readwrite');
    const store = transaction.objectStore('sessions');

    return new Promise((resolve, reject) => {
      const request = store.delete(sessionId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadLastSession() {
    const sessions = await this.loadSessions();
    return sessions.length > 0 ? sessions[0] : null;
  }

  // Project operations
  async saveProject(project) {
    const db = await this.getDB();
    const transaction = db.transaction(['projects'], 'readwrite');
    const store = transaction.objectStore('projects');

    return new Promise((resolve, reject) => {
      const request = store.put(project);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async loadProjects() {
    const db = await this.getDB();
    const transaction = db.transaction(['projects'], 'readonly');
    const store = transaction.objectStore('projects');

    return new Promise((resolve, reject) => {
      // Get all and sort by lastActive descending
      const request = store.getAll();
      request.onsuccess = () => {
        const projects = request.result || [];
        // Sort efficiently by ensuring we use numbers
        resolve(projects.sort((a, b) => (Number(b.lastActive) || 0) - (Number(a.lastActive) || 0)));
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getProject(projectId) {
    const db = await this.getDB();
    const transaction = db.transaction(['projects'], 'readonly');
    const store = transaction.objectStore('projects');

    return new Promise((resolve, reject) => {
      const request = store.get(projectId);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  async deleteProject(projectId) {
    const db = await this.getDB();
    const transaction = db.transaction(['projects'], 'readwrite');
    const store = transaction.objectStore('projects');

    return new Promise((resolve, reject) => {
      const request = store.delete(projectId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // Correction operations (Learning)
  async saveCorrection(correction) {
    const db = await this.getDB();
    const transaction = db.transaction(['corrections'], 'readwrite');
    const store = transaction.objectStore('corrections');

    return new Promise((resolve, reject) => {
      const request = store.add(correction);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getCorrections(type, limit = 50) {
    const db = await this.getDB();
    const transaction = db.transaction(['corrections'], 'readonly');
    const store = transaction.objectStore('corrections');
    const index = store.index('type');

    return new Promise((resolve, reject) => {
      const request = index.getAll(type);
      request.onsuccess = () => {
        let results = request.result || [];
        // Sort by timestamp desc and take limit
        results.sort((a, b) => b.timestamp - a.timestamp);
        resolve(results.slice(0, limit));
      };
      request.onerror = () => reject(request.error);
    });
  }

  // Feedback operations
  async saveFeedback(feedback) {
    const db = await this.getDB();
    const transaction = db.transaction(['feedback'], 'readwrite');
    const store = transaction.objectStore('feedback');

    return new Promise((resolve, reject) => {
      const request = store.add({
        ...feedback,
        timestamp: Date.now()
      });
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async getFeedback(projectId = null, limit = 100) {
    const db = await this.getDB();
    const transaction = db.transaction(['feedback'], 'readonly');
    const store = transaction.objectStore('feedback');

    return new Promise((resolve, reject) => {
      const request = projectId
        ? store.index('projectId').getAll(projectId)
        : store.getAll();
      request.onsuccess = () => {
        let results = request.result || [];
        // Sort by most recent first, limit
        results.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
        resolve(results.slice(0, limit));
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getFeedbackStats() {
    const all = await this.getFeedback(null, 10000);
    const total = all.length;
    const helpful = all.filter(f => f.isHelpful).length;
    const notHelpful = total - helpful;
    const withComments = all.filter(f => f.comment && f.comment.trim()).length;

    // Recent trend (last 7 days)
    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = all.filter(f => f.timestamp > weekAgo);
    const recentHelpful = recent.filter(f => f.isHelpful).length;

    return {
      total,
      helpful,
      notHelpful,
      helpfulRate: total > 0 ? Math.round((helpful / total) * 100) : 0,
      withComments,
      recentTotal: recent.length,
      recentHelpful,
      recentHelpfulRate: recent.length > 0 ? Math.round((recentHelpful / recent.length) * 100) : 0
    };
  }

  // Cleanup operations
  async clearAllData() {
    const db = await this.getDB();
    const storeNames = ['tabs', 'categories', 'settings', 'notes', 'sessions', 'projects', 'feedback', 'corrections'];
    const available = storeNames.filter(s => db.objectStoreNames.contains(s));
    const transaction = db.transaction(available, 'readwrite');

    available.forEach(name => transaction.objectStore(name).clear());

    return new Promise((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
}

export default StorageService;

