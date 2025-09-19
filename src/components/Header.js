import React from 'react';
import { Brain, List, BarChart3, Play, Database, Settings } from 'lucide-react';

const Header = ({
  onAnalyzeTabs,
  viewMode,
  onViewModeChange,
  useDemoData,
  onDemoDataToggle,
  showStatistics,
  onStatisticsToggle
}) => {
  return (
    <div className="bg-white border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-lg">
            <Brain className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-gray-900">TabMind</h1>
            <p className="text-xs text-gray-500">AI Tab Organizer</p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-3">
          {/* Demo Data Toggle */}
          <button
            onClick={onDemoDataToggle}
            className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              useDemoData
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title={useDemoData ? 'Using demo data' : 'Using real tabs'}
          >
            <Database className="w-4 h-4" />
            <span>Demo</span>
          </button>

          {/* Analyze Tabs Button */}
          <button
            onClick={onAnalyzeTabs}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            title="Analyze and categorize tabs"
          >
            <Play className="w-4 h-4" />
            <span>Analyze Tabs</span>
          </button>

          {/* View Mode Toggle */}
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => onViewModeChange('mindmap')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'mindmap'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="Mind Map View"
            >
              <Brain className="w-4 h-4" />
              <span>Mind Map</span>
            </button>
            <button
              onClick={() => onViewModeChange('list')}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              title="List View"
            >
              <List className="w-4 h-4" />
              <span>List</span>
            </button>
          </div>

          {/* Statistics Toggle */}
          <button
            onClick={onStatisticsToggle}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              showStatistics
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            title="Show statistics"
          >
            <BarChart3 className="w-4 h-4" />
            <span>Stats</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
