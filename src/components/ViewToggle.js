import React from 'react';

export default function ViewToggle({ currentView, onViewChange }) {
    return (
        <div className="flex items-center justify-center p-4 pb-0 bg-gray-50">
            <div className="bg-gray-200 p-1 rounded-xl inline-flex relative">
                {/* 
                    Simple sliding pill design or just conditional styling.
                    Let's use conditional styling for simplicity and robustness.
                */}
                <button
                    onClick={() => onViewChange('groups')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${currentView === 'groups'
                        ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                        : 'text-gray-500 hover:text-gray-900'
                        }`}
                >
                    Groups
                </button>
                <button
                    onClick={() => onViewChange('allTabs')}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${currentView === 'allTabs'
                        ? 'bg-white text-blue-600 shadow-sm ring-1 ring-black/5'
                        : 'text-gray-500 hover:text-gray-900'
                        }`}
                >
                    All Tabs
                </button>
            </div>
        </div>
    );
}
