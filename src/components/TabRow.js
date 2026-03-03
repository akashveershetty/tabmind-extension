import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, Check, X } from 'lucide-react';
import { Button } from './ui/button';
import { toast } from 'sonner';

export default function TabRow({ tab, selected, onToggleSelect, onCategoryChange, isActive }) {
    const [isEditingCategory, setIsEditingCategory] = useState(false);
    const [categoryInput, setCategoryInput] = useState(tab.projectTitle || 'Uncategorized');
    const inputRef = useRef(null);

    useEffect(() => {
        setCategoryInput(tab.projectTitle || 'Uncategorized');
    }, [tab.projectTitle]);

    useEffect(() => {
        if (isEditingCategory && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditingCategory]);

    const handleKeyDown = (e) => {
        if (e.key === 'Enter') {
            submitCategoryChange();
        } else if (e.key === 'Escape') {
            setIsEditingCategory(false);
            setCategoryInput(tab.projectTitle || 'Uncategorized');
        }
    };

    const submitCategoryChange = () => {
        const newCategory = categoryInput.trim();
        if (newCategory && newCategory !== (tab.projectTitle || 'Uncategorized')) {
            onCategoryChange(tab.id, tab.projectId, newCategory);
        }
        setIsEditingCategory(false);
    };

    // Format date: "Feb 12, 10:30 AM"
    const formatDate = (timestamp) => {
        if (!timestamp) return '-';
        return new Date(timestamp).toLocaleString([], {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className={`group grid grid-cols-[24px_minmax(100px,1fr)_100px_24px] items-center gap-2 p-2 border-b border-gray-100 hover:bg-gray-50 transition-colors ${selected ? 'bg-blue-50/50' : ''}`}>
            {/* Selection */}
            <div className="flex justify-center">
                <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggleSelect(tab.id)}
                    className="w-3.5 h-3.5 text-blue-600 rounded border-gray-300 focus:ring-blue-500 cursor-pointer"
                />
            </div>

            {/* Title & Date */}
            <div className="flex flex-col min-w-0 pr-2">
                <div className="flex items-center gap-2 min-w-0">
                    <a
                        href={tab.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-gray-900 hover:text-blue-600 truncate text-sm block"
                        title={tab.title}
                    >
                        {tab.title}
                    </a>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium border flex-shrink-0 ${isActive
                        ? 'bg-green-50 text-green-700 border-green-200'
                        : 'bg-gray-50 text-gray-500 border-gray-200'
                        }`}>
                        {isActive ? 'Active' : 'Saved'}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400 mt-0.5">
                    <span className="truncate max-w-[120px] text-gray-500">
                        {new URL(tab.url).hostname.replace('www.', '')}
                    </span>
                    <span>•</span>
                    <span className="whitespace-nowrap">{formatDate(tab.lastAccessed)}</span>
                </div>
            </div>

            {/* Category (Editable) */}
            <div className="min-w-0">
                {isEditingCategory ? (
                    <div className="flex items-center">
                        <input
                            ref={inputRef}
                            type="text"
                            value={categoryInput}
                            onChange={(e) => setCategoryInput(e.target.value)}
                            onKeyDown={handleKeyDown}
                            onBlur={submitCategoryChange}
                            className="w-full px-2 py-1 text-xs border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-200"
                        />
                    </div>
                ) : (
                    <div
                        className="flex items-center gap-1 group/cat cursor-pointer py-1 px-1.5 -ml-1.5 rounded hover:bg-white hover:shadow-sm border border-transparent hover:border-gray-200 transition-all truncate"
                        onClick={() => setIsEditingCategory(true)}
                        title="Click to edit category"
                    >
                        <span className="text-xs text-gray-600 font-medium truncate">
                            {tab.projectTitle || 'Uncategorized'}
                        </span>
                        <div className="opacity-0 group-hover/cat:opacity-100 text-gray-400 flex-shrink-0">
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                            </svg>
                        </div>
                    </div>
                )}
            </div>

            {/* Open Action */}
            <div className="flex justify-end">
                <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6 text-gray-400 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => window.open(tab.url, '_blank')}
                    title="Open in new tab"
                >
                    <ExternalLink className="w-3 h-3" />
                </Button>
            </div>
        </div>
    );
}
