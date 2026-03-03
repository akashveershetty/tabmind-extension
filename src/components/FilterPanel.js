import React, { useState, useCallback } from 'react';
import { Filter, X, ChevronDown, ChevronUp } from 'lucide-react';

const FilterPanel = ({ filters, onFilterChange, categories, tags }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedTags, setSelectedTags] = useState(filters.tags || []);

  const handleCategoryChange = useCallback((category) => {
    onFilterChange({
      ...filters,
      category
    });
  }, [filters, onFilterChange]);

  const handlePriorityChange = useCallback((priority) => {
    onFilterChange({
      ...filters,
      priority
    });
  }, [filters, onFilterChange]);

  const handleTagToggle = useCallback((tag) => {
    const newTags = selectedTags.includes(tag)
      ? selectedTags.filter(t => t !== tag)
      : [...selectedTags, tag];
    
    setSelectedTags(newTags);
    onFilterChange({
      ...filters,
      tags: newTags
    });
  }, [selectedTags, filters, onFilterChange]);

  const handleClearFilters = useCallback(() => {
    setSelectedTags([]);
    onFilterChange({
      category: 'all',
      priority: 'all',
      tags: []
    });
  }, [onFilterChange]);

  const hasActiveFilters = filters.category !== 'all' || 
                          filters.priority !== 'all' || 
                          filters.tags.length > 0;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="w-4 h-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">Filters</span>
            </div>
            
            {/* Category Filter */}
            <select
              value={filters.category}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name} ({category.count || 0})
                </option>
              ))}
            </select>

            {/* Priority Filter */}
            <select
              value={filters.priority}
              onChange={(e) => handlePriorityChange(e.target.value)}
              className="text-sm border border-gray-300 rounded-md px-3 py-1.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700"
              >
                <X className="w-4 h-4" />
                <span>Clear</span>
              </button>
            )}
          </div>

          {/* Expand/Collapse Tags */}
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center space-x-1 text-sm text-gray-500 hover:text-gray-700"
          >
            <span>Tags</span>
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>

        {/* Tags Filter */}
        {isExpanded && (
          <div className="mt-3 pt-3 border-t border-gray-200">
            <div className="flex flex-wrap gap-2">
              {tags.map(tag => (
                <button
                  key={tag.id}
                  onClick={() => handleTagToggle(tag.id)}
                  className={`tag ${
                    selectedTags.includes(tag.id) ? 'active' : 'inactive'
                  }`}
                >
                  {tag.name} ({tag.count || 0})
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FilterPanel;

