import React from 'react';
import { X, BarChart3, PieChart, TrendingUp, Clock, Tag, Folder } from 'lucide-react';

const StatisticsPanel = ({ statistics, onClose }) => {
  if (!statistics) return null;

  const {
    totalTabs,
    categories,
    tags,
    highPriorityTabs,
    mediumPriorityTabs,
    lowPriorityTabs,
    mostCommonCategory,
    mostCommonTag
  } = statistics;

  // Calculate percentages
  const highPriorityPercent = totalTabs > 0 ? Math.round((highPriorityTabs / totalTabs) * 100) : 0;
  const mediumPriorityPercent = totalTabs > 0 ? Math.round((mediumPriorityTabs / totalTabs) * 100) : 0;
  const lowPriorityPercent = totalTabs > 0 ? Math.round((lowPriorityTabs / totalTabs) * 100) : 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-2xl max-h-[80vh] overflow-hidden mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Tab Statistics</h2>
              <p className="text-sm text-gray-500">Overview of your tab organization</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[60vh]">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Overview Stats */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <TrendingUp className="w-5 h-5" />
                <span>Overview</span>
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Total Tabs</span>
                  <span className="text-2xl font-bold text-blue-600">{totalTabs}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Categories</span>
                  <span className="text-2xl font-bold text-green-600">{categories}</span>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">Tags</span>
                  <span className="text-2xl font-bold text-purple-600">{tags}</span>
                </div>
              </div>
            </div>

            {/* Priority Distribution */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
                <PieChart className="w-5 h-5" />
                <span>Priority Distribution</span>
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">High Priority</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-red-600">{highPriorityTabs}</span>
                    <span className="text-xs text-gray-500 ml-2">({highPriorityPercent}%)</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Medium Priority</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-yellow-600">{mediumPriorityTabs}</span>
                    <span className="text-xs text-gray-500 ml-2">({mediumPriorityPercent}%)</span>
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                    <span className="text-sm font-medium text-gray-700">Low Priority</span>
                  </div>
                  <div className="text-right">
                    <span className="text-lg font-bold text-green-600">{lowPriorityTabs}</span>
                    <span className="text-xs text-gray-500 ml-2">({lowPriorityPercent}%)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Most Common Items */}
          <div className="mt-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
              <Tag className="w-5 h-5" />
              <span>Most Common</span>
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {mostCommonCategory && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Folder className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-gray-700">Most Common Category</span>
                  </div>
                  <div className="text-lg font-semibold text-blue-600">
                    {mostCommonCategory.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {mostCommonCategory.count} tabs
                  </div>
                </div>
              )}
              
              {mostCommonTag && (
                <div className="p-4 bg-purple-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <Tag className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-gray-700">Most Common Tag</span>
                  </div>
                  <div className="text-lg font-semibold text-purple-600">
                    {mostCommonTag.name}
                  </div>
                  <div className="text-sm text-gray-500">
                    {mostCommonTag.count} tabs
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Insights */}
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Insights</h4>
            <div className="space-y-2 text-sm text-gray-600">
              {highPriorityPercent > 30 && (
                <p>• You have many high-priority tabs. Consider reviewing and organizing them.</p>
              )}
              {categories > 8 && (
                <p>• You have many categories. Consider consolidating similar ones.</p>
              )}
              {totalTabs > 20 && (
                <p>• You have many open tabs. Consider closing unused ones to improve performance.</p>
              )}
              {mostCommonCategory && mostCommonCategory.count > totalTabs * 0.4 && (
                <p>• Most of your tabs are in "{mostCommonCategory.name}". Consider creating subcategories.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsPanel;

