import React from 'react';
import { ChevronDown, ChevronRight, Folder, FolderOpen } from 'lucide-react';

const CategoryNode = ({ category, isCollapsed, onToggle, hasTabs }) => {
  if (!category) return null;

  const { id, name, color, tabs = [] } = category;
  const tabCount = tabs.length;

  return (
    <div className="category-header">
      <div className="flex items-center space-x-3">
        <button
          onClick={onToggle}
          className="flex items-center justify-center w-6 h-6 rounded hover:bg-gray-100 transition-colors"
          disabled={!hasTabs}
        >
          {hasTabs ? (
            isCollapsed ? (
              <ChevronRight className="w-4 h-4 text-gray-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-gray-500" />
            )
          ) : (
            <div className="w-4 h-4" />
          )}
        </button>

        <div
          className="w-4 h-4 rounded-full flex-shrink-0"
          style={{ backgroundColor: color }}
        />

        <div className="flex items-center space-x-2">
          {isCollapsed ? (
            <Folder className="w-5 h-5 text-gray-500" />
          ) : (
            <FolderOpen className="w-5 h-5 text-gray-500" />
          )}
          <span className="font-medium text-gray-900">{name}</span>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">
            {tabCount} {tabCount === 1 ? 'tab' : 'tabs'}
          </span>
          
          {/* Priority indicators */}
          {hasTabs && (
            <div className="flex space-x-1">
              {tabs.filter(tab => tab.priority === 'high').length > 0 && (
                <div className="priority-indicator high" title="High priority tabs" />
              )}
              {tabs.filter(tab => tab.priority === 'medium').length > 0 && (
                <div className="priority-indicator medium" title="Medium priority tabs" />
              )}
              {tabs.filter(tab => tab.priority === 'low').length > 0 && (
                <div className="priority-indicator low" title="Low priority tabs" />
              )}
            </div>
          )}
        </div>
      </div>

      {/* Category actions */}
      <div className="flex items-center space-x-2">
        {hasTabs && (
          <div className="flex items-center space-x-1 text-xs text-gray-500">
            <span>Click to {isCollapsed ? 'expand' : 'collapse'}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryNode;

