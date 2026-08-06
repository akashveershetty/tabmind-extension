import React from 'react';
import analytics from '../services/analyticsService';

export default function ViewToggle({
    currentView,
    onViewChange,
    groupCount = 0,
    tabCount = 0,
    isMergeMode,
    onToggleMergeMode
}) {
    const handleSwitchView = (view) => {
        analytics.track('change_view_mode', { view });
        onViewChange(view);
    };

    return (
        <div className="flex items-center justify-between px-4 py-2.5 bg-[var(--bg-main)] border-b border-[var(--border-main)] transition-colors duration-200">
            {/* View Switcher Pills */}
            <div className="bg-[var(--bg-surface)] p-1 rounded-xl flex gap-1 text-xs font-medium border border-[var(--border-main)] shadow-sm">
                <button
                    onClick={() => handleSwitchView('groups')}
                    className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                        currentView === 'groups'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                >
                    Groups
                    {groupCount > 0 && (
                        <span className={`px-1.5 py-0.2 text-[9px] font-mono rounded ${
                            currentView === 'groups' ? 'bg-indigo-700 text-white' : 'bg-[var(--bg-card-quote)] text-[var(--text-muted)]'
                        }`}>
                            {groupCount}
                        </span>
                    )}
                </button>
                <button
                    onClick={() => handleSwitchView('allTabs')}
                    className={`px-3.5 py-1 rounded-lg text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 ${
                        currentView === 'allTabs'
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-[var(--text-muted)] hover:text-[var(--text-main)]'
                    }`}
                >
                    {tabCount > 0 ? `${tabCount} Tabs` : 'All Tabs'}
                </button>
            </div>

            {/* Select Projects Button on the same row */}
            {currentView === 'groups' && onToggleMergeMode && (
                <button
                    onClick={onToggleMergeMode}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isMergeMode
                            ? 'bg-[var(--bg-surface)] text-[var(--text-main)] border border-[var(--border-main)]'
                            : 'text-indigo-400 hover:text-indigo-300 hover:bg-indigo-500/10'
                    }`}
                >
                    {isMergeMode ? 'Cancel Selection' : 'Select Projects'}
                </button>
            )}
        </div>
    );
}
