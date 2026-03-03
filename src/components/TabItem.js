import React from 'react';
import { ExternalLink, Trash2 } from 'lucide-react';
import { Button } from './ui/button';

export default function TabItem({ tab, selected, onToggleSelect, onDelete }) {
    // Format date: "Today at 10:30 AM" or "Feb 12"
    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const isToday = date.toDateString() === now.toDateString();

        if (isToday) {
            return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
        }
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    return (
        <div className={`flex items-center gap-3 p-3 rounded-lg border transition-all group ${selected ? 'bg-blue-50 border-blue-200' : 'bg-white border-gray-100 hover:border-gray-300'
            }`}>
            {/* Selection Checkbox */}
            <div className="flex-shrink-0">
                <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggleSelect(tab.id)}
                    className="w-5 h-5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
            </div>

            {/* Icon */}
            <div className="flex-shrink-0 w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center border border-gray-100">
                {tab.favIconUrl ? (
                    <img src={tab.favIconUrl} alt="" className="w-5 h-5" />
                ) : (
                    <span className="text-sm">📄</span>
                )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
                <div className="font-medium text-gray-900 truncate text-sm">{tab.title}</div>
                <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span className="truncate max-w-[150px]">{new URL(tab.url).hostname.replace('www.', '')}</span>
                    <span>•</span>
                    <span>{formatDate(tab.lastAccessed)}</span>
                    {tab.projectTitle && (
                        <>
                            <span>•</span>
                            <span className="flex items-center gap-1 bg-gray-100 px-1.5 py-0.5 rounded text-gray-600">
                                {tab.projectEmoji} {tab.projectTitle}
                            </span>
                        </>
                    )}
                </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-gray-400 hover:text-blue-600"
                    onClick={() => window.open(tab.url, '_blank')}
                    title="Open in new tab"
                >
                    <ExternalLink className="w-4 h-4" />
                </Button>
            </div>
        </div>
    );
}
