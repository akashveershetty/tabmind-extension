import React from 'react';

// Adapted from UserStory1.tsx in Figma mocks
export default function ProjectCard({ project, onResume, onClick, selectable, selected, onToggleSelect, openTabUrls }) {
    // Mock colors/icons if not present in data
    const tabCount = project.tabs ? project.tabs.length : 0;

    // Show first 3-5 tabs
    const previewTabs = project.tabs ? project.tabs.slice(0, 5) : [];

    // date formatting
    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        // If less than 24 hours, show "Xh ago"
        if (diff < 24 * 60 * 60 * 1000) {
            const hours = Math.floor(diff / (60 * 60 * 1000));
            if (hours < 1) return 'Just now';
            return `${hours}h ago`;
        }
        return date.toLocaleDateString();
    };

    return (
        <div
            className={`bg-white rounded-2xl p-4 shadow-sm border transition-all duration-200 cursor-pointer hover:shadow-md relative group ${selected ? 'border-primary-500 ring-2 ring-primary-500 ring-opacity-50' : 'border-gray-200'}`}
            onClick={onClick}
        >
            {selectable && (
                <div className="absolute top-4 right-4 z-10" onClick={(e) => e.stopPropagation()}>
                    <input
                        type="checkbox"
                        checked={selected}
                        onChange={onToggleSelect}
                        className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    />
                </div>
            )}

            <div className="flex items-start gap-3">
                {/* Icon */}
                <div className="text-3xl flex-shrink-0 mt-1">{project.emoji || '📁'}</div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Header Row: Title */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-gray-900 truncate text-base">{project.title}</h3>
                    </div>

                    {/* Metadata Row */}
                    <div className="flex items-center gap-2 text-xs text-gray-500 mb-3">
                        <span className="font-medium">{tabCount} tabs</span>
                        <span>•</span>
                        <span>{formatDate(project.lastActive || project.createdAt)}</span>
                    </div>

                    {/* Summary */}
                    {project.summary && (
                        <p className="text-sm text-gray-600 line-clamp-2 mb-4 leading-relaxed">{project.summary}</p>
                    )}

                    {/* Tabs Preview (Retained but styled to fit) */}
                    {previewTabs.length > 0 && (
                        <div className="space-y-1.5 mb-4">
                            {previewTabs.map((tab, tabIdx) => {
                                const isActive = openTabUrls?.has(tab.url);
                                return (
                                    <div
                                        key={tab.id || tabIdx}
                                        className="flex items-center gap-2 max-w-full cursor-pointer hover:bg-gray-50 p-1 -ml-1 rounded transition-colors"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            chrome.tabs.create({ url: tab.url, active: true });
                                        }}
                                        title={tab.url}
                                    >
                                        <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                                            {tab.favIconUrl ? (
                                                <img src={tab.favIconUrl} alt="" className="w-3.5 h-3.5" />
                                            ) : (
                                                <span className="text-xs">📄</span>
                                            )}
                                        </div>
                                        <span className="text-xs text-gray-600 truncate flex-1 hover:text-blue-600 group-hover/link:underline">{tab.title}</span>
                                        <span className={`text-[9px] px-1 py-0 rounded-full font-medium ${isActive
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-gray-100 text-gray-500'
                                            }`}>
                                            {isActive ? 'Active' : 'Saved'}
                                        </span>
                                    </div>
                                );
                            })}
                            {tabCount > previewTabs.length && (
                                <p className="text-xs text-gray-400 pl-6">
                                    +{tabCount - previewTabs.length} more
                                </p>
                            )}
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-50">
                        <button
                            className="text-blue-600 text-xs font-semibold hover:text-blue-700 flex items-center gap-1 transition-colors"
                            onClick={(e) => { e.stopPropagation(); onResume(project); }}
                        >
                            Resume Work &rarr;
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
