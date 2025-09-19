import { useState, useEffect, useCallback } from 'react';
import AICategorizationService from '../services/aiCategorizationService';
import StorageService from '../services/storageService';

export const useTabManagement = () => {
  const [tabs, setTabs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const aiService = new AICategorizationService();
  const storageService = new StorageService();

  // Initialize storage
  useEffect(() => {
    storageService.initialize();
  }, []);

  // Load tabs from storage
  const loadTabs = useCallback(async () => {
    setIsLoading(true);
    try {
      const loadedTabs = await storageService.loadTabs();
      setTabs(loadedTabs);
      
      // Update categories and tags
      updateCategoriesAndTags(loadedTabs);
      
      // Update statistics
      updateStatistics(loadedTabs);
    } catch (error) {
      console.error('Error loading tabs:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Save tabs to storage
  const saveTabs = useCallback(async (tabsToSave) => {
    try {
      await storageService.saveTabs(tabsToSave);
      setTabs(tabsToSave);
      updateCategoriesAndTags(tabsToSave);
      updateStatistics(tabsToSave);
    } catch (error) {
      console.error('Error saving tabs:', error);
    }
  }, []);

  // Categorize tabs using AI
  const categorizeTabs = useCallback(async (tabsToCategorize) => {
    setIsLoading(true);
    try {
      const categorizedTabs = await aiService.categorizeMultipleTabs(tabsToCategorize);
      await saveTabs(categorizedTabs);
      return categorizedTabs;
    } catch (error) {
      console.error('Error categorizing tabs:', error);
      return tabsToCategorize;
    } finally {
      setIsLoading(false);
    }
  }, [saveTabs]);

  // Open a tab
  const openTab = useCallback(async (tabId) => {
    try {
      // Send message to background script
      const response = await chrome.runtime.sendMessage({
        action: 'openTab',
        tabId: tabId
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to open tab');
      }
    } catch (error) {
      console.error('Error opening tab:', error);
      throw error;
    }
  }, []);

  // Close a tab
  const closeTab = useCallback(async (tabId) => {
    try {
      // Send message to background script
      const response = await chrome.runtime.sendMessage({
        action: 'closeTab',
        tabId: tabId
      });
      
      if (!response.success) {
        throw new Error(response.error || 'Failed to close tab');
      }

      // Remove from local state
      setTabs(prevTabs => {
        const newTabs = prevTabs.filter(tab => tab.id !== tabId);
        updateCategoriesAndTags(newTabs);
        updateStatistics(newTabs);
        return newTabs;
      });
    } catch (error) {
      console.error('Error closing tab:', error);
      throw error;
    }
  }, []);

  // Update a tab
  const updateTab = useCallback(async (tabId, updates) => {
    try {
      setTabs(prevTabs => {
        const newTabs = prevTabs.map(tab => 
          tab.id === tabId ? { ...tab, ...updates } : tab
        );
        updateCategoriesAndTags(newTabs);
        updateStatistics(newTabs);
        return newTabs;
      });

      // Save to storage
      const updatedTabs = tabs.map(tab => 
        tab.id === tabId ? { ...tab, ...updates } : tab
      );
      await storageService.saveTabs(updatedTabs);
    } catch (error) {
      console.error('Error updating tab:', error);
      throw error;
    }
  }, [tabs, storageService]);

  // Add a note to a tab
  const addNote = useCallback(async (tabId, note) => {
    try {
      await updateTab(tabId, { notes: note });
    } catch (error) {
      console.error('Error adding note:', error);
      throw error;
    }
  }, [updateTab]);

  // Search tabs
  const searchTabs = useCallback((tabsToSearch, query) => {
    if (!query.trim()) return tabsToSearch;
    
    const searchTerm = query.toLowerCase();
    return tabsToSearch.filter(tab => 
      tab.title.toLowerCase().includes(searchTerm) ||
      tab.url.toLowerCase().includes(searchTerm) ||
      tab.domain.toLowerCase().includes(searchTerm) ||
      tab.tags.some(tag => tag.toLowerCase().includes(searchTerm)) ||
      tab.category.toLowerCase().includes(searchTerm) ||
      (tab.notes && tab.notes.toLowerCase().includes(searchTerm))
    );
  }, []);

  // Filter tabs
  const filterTabs = useCallback((tabsToFilter, filters) => {
    let filtered = tabsToFilter;

    // Category filter
    if (filters.category && filters.category !== 'all') {
      filtered = filtered.filter(tab => tab.category === filters.category);
    }

    // Priority filter
    if (filters.priority && filters.priority !== 'all') {
      filtered = filtered.filter(tab => tab.priority === filters.priority);
    }

    // Tag filters
    if (filters.tags && filters.tags.length > 0) {
      filtered = filtered.filter(tab => 
        filters.tags.some(tag => tab.tags.includes(tag))
      );
    }

    return filtered;
  }, []);

  // Update categories and tags from tabs
  const updateCategoriesAndTags = useCallback((tabsToUpdate) => {
    // Extract categories
    const categoryMap = new Map();
    tabsToUpdate.forEach(tab => {
      const categoryId = tab.category;
      if (!categoryMap.has(categoryId)) {
        categoryMap.set(categoryId, {
          id: categoryId,
          name: tab.categoryName || categoryId,
          color: tab.categoryColor || '#6b7280',
          count: 0
        });
      }
      categoryMap.get(categoryId).count++;
    });

    setCategories(Array.from(categoryMap.values()));

    // Extract tags
    const tagMap = new Map();
    tabsToUpdate.forEach(tab => {
      tab.tags.forEach(tag => {
        if (!tagMap.has(tag)) {
          tagMap.set(tag, {
            id: tag,
            name: tag.split('-').map(word => 
              word.charAt(0).toUpperCase() + word.slice(1)
            ).join(' '),
            count: 0
          });
        }
        tagMap.get(tag).count++;
      });
    });

    setTags(Array.from(tagMap.values()));
  }, []);

  // Update statistics
  const updateStatistics = useCallback((tabsToUpdate) => {
    const stats = {
      totalTabs: tabsToUpdate.length,
      categories: new Set(tabsToUpdate.map(tab => tab.category)).size,
      tags: new Set(tabsToUpdate.flatMap(tab => tab.tags)).size,
      highPriorityTabs: tabsToUpdate.filter(tab => tab.priority === 'high').length,
      mediumPriorityTabs: tabsToUpdate.filter(tab => tab.priority === 'medium').length,
      lowPriorityTabs: tabsToUpdate.filter(tab => tab.priority === 'low').length,
      lastUpdated: Date.now()
    };

    // Find most common category
    const categoryCounts = {};
    tabsToUpdate.forEach(tab => {
      categoryCounts[tab.category] = (categoryCounts[tab.category] || 0) + 1;
    });
    const mostCommonCategory = Object.entries(categoryCounts)
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count)[0];

    if (mostCommonCategory) {
      const category = tabsToUpdate.find(tab => tab.category === mostCommonCategory.id);
      stats.mostCommonCategory = {
        id: mostCommonCategory.id,
        name: category?.categoryName || mostCommonCategory.id,
        count: mostCommonCategory.count
      };
    }

    // Find most common tag
    const tagCounts = {};
    tabsToUpdate.forEach(tab => {
      tab.tags.forEach(tag => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });
    const mostCommonTag = Object.entries(tagCounts)
      .map(([id, count]) => ({ id, count }))
      .sort((a, b) => b.count - a.count)[0];

    if (mostCommonTag) {
      stats.mostCommonTag = {
        id: mostCommonTag.id,
        name: mostCommonTag.id.split('-').map(word => 
          word.charAt(0).toUpperCase() + word.slice(1)
        ).join(' '),
        count: mostCommonTag.count
      };
    }

    setStatistics(stats);
  }, []);

  return {
    tabs,
    categories,
    tags,
    statistics,
    isLoading,
    loadTabs,
    saveTabs,
    categorizeTabs,
    openTab,
    closeTab,
    updateTab,
    addNote,
    searchTabs,
    filterTabs
  };
};
