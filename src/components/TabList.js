import React, { useState } from 'react';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ExternalLink, X, Edit3, MessageSquare, Clock, Star, Filter } from 'lucide-react';
import TabNode from './TabNode';

const TabList = ({
  tabs,
  categories,
  onTabClick,
  onTabClose,
  onTabUpdate,
  onAddNote
}) => {
  const [sortBy, setSortBy] = useState('category'); // 'category', 'priority', 'lastAccessed'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc', 'desc'

  // Sort tabs based on current sort criteria
  const sortedTabs = React.useMemo(() => {
    const sorted = [...tabs].sort((a, b) => {
      let aValue, bValue;

      switch (sortBy) {
        case 'category':
          aValue = a.categoryName || a.category;
          bValue = b.categoryName || b.category;
          break;
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1, normal: 0 };
          aValue = priorityOrder[a.priority] || 0;
          bValue = priorityOrder[b.priority] || 0;
          break;
        case 'lastAccessed':
          aValue = a.lastAccessed;
          bValue = b.lastAccessed;
          break;
        case 'title':
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [tabs, sortBy, sortOrder]);

  // Group tabs by category for display
  const groupedTabs = React.useMemo(() => {
    if (sortBy !== 'category') {
      return { 'All Tabs': sortedTabs };
    }

    const grouped = {};
    sortedTabs.forEach(tab => {
      const categoryName = tab.categoryName || tab.category || 'Uncategorized';
      if (!grouped[categoryName]) {
        grouped[categoryName] = [];
      }
      grouped[categoryName].push(tab);
    });

    return grouped;
  }, [sortedTabs, sortBy]);

  const handleSortChange = (newSortBy) => {
    if (sortBy === newSortBy) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(newSortBy);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (column) => {
    if (sortBy !== column) return null;
    return sortOrder === 'asc' ? '↑' : '↓';
  };

  return (
    <div className="h-full flex flex-col">
      {/* Sort Controls */}
      <div className="px-4 py-3 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Sort by:</span>
          </div>

          <div className="flex space-x-2">
            {[
              { key: 'category', label: 'Category' },
              { key: 'priority', label: 'Priority' },
              { key: 'lastAccessed', label: 'Last Accessed' },
              { key: 'title', label: 'Title' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => handleSortChange(key)}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${sortBy === key
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
              >
                {label} {getSortIcon(key)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Tab List */}
      <div className="flex-1 overflow-auto">
        {Object.entries(groupedTabs).map(([groupName, groupTabs]) => (
          <div key={groupName} className="mb-6">
            {/* Group Header */}
            <div className="px-4 py-2 bg-gray-50 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                  <span>{groupTabs[0]?.emoji || '📂'}</span>
                  {groupName}
                </h3>
                <span className="text-xs text-gray-500">
                  {groupTabs.length} {groupTabs.length === 1 ? 'tab' : 'tabs'}
                </span>
              </div>
            </div>

            {/* Tabs */}
            <div className="p-4">
              <SortableContext
                items={groupTabs.map(tab => tab.id)}
                strategy={verticalListSortingStrategy}
              >
                <div className="space-y-2">
                  {groupTabs.map(tab => (
                    <TabNode
                      key={tab.id}
                      tab={tab}
                      onTabClick={onTabClick}
                      onTabClose={onTabClose}
                      onEditNote={() => onAddNote(tab.id, '')}
                    />
                  ))}
                </div>
              </SortableContext>
            </div>
          </div>
        ))}

        {/* Empty State */}
        {tabs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <ExternalLink className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No tabs found</h3>
            <p className="text-sm text-gray-500 text-center">
              Try adjusting your search or filters, or click "Analyze Tabs" to get started.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TabList;

