import React from 'react';
import { Project } from '../types';
import { getCategoryEmoji } from '../lib/smartCategorization';

interface InsightsCardProps {
  projects: Project[];
}

export default function InsightsCard({ projects }: InsightsCardProps) {
  if (projects.length === 0) return null;

  // Group projects by category
  const categoryGroups = projects.reduce((acc, project) => {
    const category = project.category || 'Other';
    if (!acc[category]) {
      acc[category] = { count: 0, tabs: 0 };
    }
    acc[category].count++;
    acc[category].tabs += project.tabs.length;
    return acc;
  }, {} as Record<string, { count: number; tabs: number }>);

  const totalTabs = projects.reduce((sum, p) => sum + p.tabs.length, 0);
  const categories = Object.entries(categoryGroups).sort((a, b) => b[1].tabs - a[1].tabs);

  return (
    <div className="p-4 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl border border-blue-100 mb-4">
      <h3 className="text-sm font-semibold text-gray-700 mb-3">📊 Your Tab Insights</h3>
      
      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Total Projects:</span>
          <span className="font-semibold text-gray-900">{projects.length}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Total Tabs:</span>
          <span className="font-semibold text-gray-900">{totalTabs}</span>
        </div>
      </div>

      {categories.length > 0 && (
        <>
          <div className="h-px bg-blue-200 my-3"></div>
          <div className="space-y-2">
            <p className="text-xs font-medium text-gray-500 mb-2">Categories:</p>
            {categories.slice(0, 5).map(([category, data]) => (
              <div key={category} className="flex items-center justify-between text-sm">
                <span className="text-gray-700">
                  {getCategoryEmoji(category as any)} {category}
                </span>
                <span className="text-xs text-gray-500">
                  {data.count} {data.count === 1 ? 'project' : 'projects'} · {data.tabs} tabs
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}



