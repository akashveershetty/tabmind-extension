import React, { useState, useEffect, useCallback } from 'react';
import { DndContext, DragOverlay, closestCenter } from '@dnd-kit/core';
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import Header from './Header';
import SearchBar from './SearchBar';
import FilterPanel from './FilterPanel';
import MindMapView from './MindMapView';
import TabList from './TabList';
import StatisticsPanel from './StatisticsPanel';
import LoadingSpinner from './LoadingSpinner';
import { useTabManagement } from '../hooks/useTabManagement';
import { useStorage } from '../hooks/useStorage';
import DemoDataService from '../services/demoDataService';

const App = () => {
  const [viewMode, setViewMode] = useState('mindmap'); // 'mindmap' or 'list'
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    category: 'all',
    priority: 'all',
    tags: []
  });
  const [isLoading, setIsLoading] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [showStatistics, setShowStatistics] = useState(false);
  const [useDemoData, setUseDemoData] = useState(false);

  const {
    tabs,
    categories,
    tags,
    statistics,
    loadTabs,
    saveTabs,
    categorizeTabs,
    openTab,
    closeTab,
    updateTab,
    addNote,
    searchTabs,
    filterTabs
  } = useTabManagement();

  const { loadSettings, saveSettings } = useStorage();

  // Initialize app
  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    setIsLoading(true);
    try {
      // Load settings
      const settings = await loadSettings();
      setUseDemoData(settings.useDemoData || false);
      setViewMode(settings.viewMode || 'mindmap');
      
      if (settings.useDemoData) {
        // Use demo data for MVP demonstration
        const demoService = new DemoDataService();
        const demoTabs = demoService.getDemoTabs();
        await saveTabs(demoTabs);
      } else {
        // Load real tabs
        await loadTabs();
      }
    } catch (error) {
      console.error('Error initializing app:', error);
      // Fallback to demo data
      const demoService = new DemoDataService();
      const demoTabs = demoService.getDemoTabs();
      await saveTabs(demoTabs);
      setUseDemoData(true);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle tab capture and categorization
  const handleAnalyzeTabs = async () => {
    setIsLoading(true);
    try {
      if (useDemoData) {
        // Use demo data
        const demoService = new DemoDataService();
        const demoTabs = demoService.getDemoTabs();
        await saveTabs(demoTabs);
      } else {
        // Capture and categorize real tabs
        await loadTabs();
        const categorizedTabs = await categorizeTabs(tabs);
        await saveTabs(categorizedTabs);
      }
    } catch (error) {
      console.error('Error analyzing tabs:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Handle search
  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
  }, []);

  // Handle filter changes
  const handleFilterChange = useCallback((newFilters) => {
    setFilters(newFilters);
  }, []);

  // Handle drag and drop
  const handleDragStart = (event) => {
    setActiveId(event.active.id);
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    
    if (active.id !== over?.id) {
      // Handle tab reordering within categories
      const oldIndex = tabs.findIndex(tab => tab.id === active.id);
      const newIndex = tabs.findIndex(tab => tab.id === over.id);
      
      if (oldIndex !== -1 && newIndex !== -1) {
        const newTabs = arrayMove(tabs, oldIndex, newIndex);
        saveTabs(newTabs);
      }
    }
    
    setActiveId(null);
  };

  // Handle tab interactions
  const handleTabClick = async (tabId) => {
    try {
      await openTab(tabId);
    } catch (error) {
      console.error('Error opening tab:', error);
    }
  };

  const handleTabClose = async (tabId) => {
    try {
      await closeTab(tabId);
    } catch (error) {
      console.error('Error closing tab:', error);
    }
  };

  const handleTabUpdate = async (tabId, updates) => {
    try {
      await updateTab(tabId, updates);
    } catch (error) {
      console.error('Error updating tab:', error);
    }
  };

  const handleAddNote = async (tabId, note) => {
    try {
      await addNote(tabId, note);
    } catch (error) {
      console.error('Error adding note:', error);
    }
  };

  // Get filtered and searched tabs
  const getFilteredTabs = () => {
    let filteredTabs = tabs;

    // Apply search filter
    if (searchQuery) {
      filteredTabs = searchTabs(filteredTabs, searchQuery);
    }

    // Apply category filter
    if (filters.category !== 'all') {
      filteredTabs = filteredTabs.filter(tab => tab.category === filters.category);
    }

    // Apply priority filter
    if (filters.priority !== 'all') {
      filteredTabs = filteredTabs.filter(tab => tab.priority === filters.priority);
    }

    // Apply tag filters
    if (filters.tags.length > 0) {
      filteredTabs = filteredTabs.filter(tab => 
        filters.tags.some(tag => tab.tags.includes(tag))
      );
    }

    return filteredTabs;
  };

  const filteredTabs = getFilteredTabs();

  // Save settings when they change
  useEffect(() => {
    saveSettings({
      useDemoData,
      viewMode,
      filters
    });
  }, [useDemoData, viewMode, filters, saveSettings]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <DndContext
      collisionDetection={closestCenter}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="h-full flex flex-col bg-gray-50">
        <Header
          onAnalyzeTabs={handleAnalyzeTabs}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          useDemoData={useDemoData}
          onDemoDataToggle={setUseDemoData}
          showStatistics={showStatistics}
          onStatisticsToggle={setShowStatistics}
        />
        
        <div className="flex-1 flex flex-col overflow-hidden">
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={handleSearch}
          />
          
          <FilterPanel
            filters={filters}
            onFilterChange={handleFilterChange}
            categories={categories}
            tags={tags}
          />
          
          <div className="flex-1 overflow-hidden">
            {viewMode === 'mindmap' ? (
              <MindMapView
                tabs={filteredTabs}
                categories={categories}
                onTabClick={handleTabClick}
                onTabClose={handleTabClose}
                onTabUpdate={handleTabUpdate}
                onAddNote={handleAddNote}
              />
            ) : (
              <TabList
                tabs={filteredTabs}
                categories={categories}
                onTabClick={handleTabClick}
                onTabClose={handleTabClose}
                onTabUpdate={handleTabUpdate}
                onAddNote={handleAddNote}
              />
            )}
          </div>
        </div>
        
        {showStatistics && (
          <StatisticsPanel
            statistics={statistics}
            onClose={() => setShowStatistics(false)}
          />
        )}
      </div>
      
      <DragOverlay>
        {activeId ? (
          <div className="opacity-50">
            {/* Render dragged item */}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};

export default App;
