import React, { useState, useEffect, useRef } from 'react';
import { ExternalLink, Check, X, Pencil } from 'lucide-react';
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
        <div className={`group grid grid-cols-[24px_minmax(100px,1fr)_100px_24px] items-center gap-2 p-2 border-b border-[var(--border-main)] hover:bg-[var(--bg-surface-hover)] transition-colors ${selected ? 'bg-indigo-500/10' : ''}`}>
            {/* Selection */}
            <div className="flex justify-center">
                <input
                    type="checkbox"
                    checked={selected}
                    onChange={() => onToggleSelect(tab.id)}
                    className="w-3.5 h-3.5 text-indigo-600 rounded border-[var(--border-main)] focus:ring-indigo-500 cursor-pointer"
                />
            </div>

            {/* Title & Date */}
            <div className="flex flex-col min-w-0 pr-2">
                <div className="flex items-center gap-2 min-w-0">
                    <a
                        href={tab.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-[var(--text-main)] hover:text-indigo-400 truncate text-xs block transition-colors"
                        title={tab.title}
                    >
                        {tab.title}
                    </a>
                    <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded flex-shrink-0 ${
                        isActive
                            ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                            : 'bg-[var(--bg-card-quote)] text-[var(--text-subtle)] border border-[var(--border-subtle)]'
                    }`}>
                        {isActive ? 'Active' : 'Saved'}
                    </span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-[var(--text-subtle)] mt-0.5 font-mono">
                    <span className="truncate max-w-[120px]">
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
                            className="w-full px-2 py-1 text-xs border border-[var(--border-main)] bg-[var(--bg-card-quote)] text-[var(--text-main)] rounded focus:outline-none focus:border-indigo-500"
                        />
                    </div>
                ) : (
                    <div
                        className="flex items-center gap-1 group/cat cursor-pointer py-1 px-1.5 -ml-1.5 rounded hover:bg-[var(--bg-surface)] border border-transparent hover:border-[var(--border-main)] transition-all truncate"
                        onClick={() => setIsEditingCategory(true)}
                        title="Click to edit category"
                    >
                        <span className="text-xs text-[var(--text-muted)] font-medium truncate">
                            {tab.projectTitle || 'Uncategorized'}
                        </span>
                        <div className="opacity-0 group-hover/cat:opacity-100 text-[var(--text-subtle)] flex-shrink-0">
                            <Pencil className="w-3 h-3" />
                        </div>
                    </div>
                )}
            </div>

            {/* Open Action */}
            <div className="flex justify-end">
                <button
                    className="p-1 text-[var(--text-subtle)] hover:text-indigo-400 opacity-0 group-hover:opacity-100 transition-all rounded hover:bg-[var(--bg-surface-hover)]"
                    onClick={() => window.open(tab.url, '_blank')}
                    title="Open in new tab"
                >
                    <ExternalLink className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}
