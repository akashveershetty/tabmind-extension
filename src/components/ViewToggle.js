import React from 'react';

export default function ViewToggle({ currentView, onViewChange, groupCount = 0, tabCount = 0 }) {
    return (
        <div className="flex items-center justify-between px-4 py-2.5 bg-slate-900 border-b border-slate-800/60">
            <div className="bg-slate-800/80 p-1 rounded-xl flex gap-1 text-xs font-medium border border-slate-700/50">
                <button
                    onClick={() => onViewChange('groups')}
                    className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                        currentView === 'groups'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                    Groups
                    {groupCount > 0 && (
                        <span className={`px-1.5 py-0.2 text-[9px] font-mono rounded ${
                            currentView === 'groups' ? 'bg-indigo-700 text-white' : 'bg-slate-700 text-slate-300'
                        }`}>
                            {groupCount}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => onViewChange('allTabs')}
                    className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                        currentView === 'allTabs'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                    }`}
                >
                    All Tabs
                    {tabCount > 0 && (
                        <span className={`px-1.5 py-0.2 text-[9px] font-mono rounded ${
                            currentView === 'allTabs' ? 'bg-indigo-700 text-white' : 'bg-slate-700 text-slate-300'
                        }`}>
                            {tabCount}
                        </span>
                    )}
                </button>
            </div>
        </div>
    );
}
