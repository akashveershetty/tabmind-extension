import React, { useState } from 'react';
import { ArrowLeft, Pencil, RotateCcw, FileText, Sparkles, X, Plus, Archive, Clock, Split, Send, ThumbsUp, ThumbsDown } from 'lucide-react';
import { Button } from './ui/button';
import analytics from '../services/analyticsService';
import { submitFeedbackToGoogleForms } from '../services/googleFormsService';

export default function ProjectDetail({ project, onBack, onResume, onUpdateProject, onUpdateTab, onSplitTabs, onReanalyze, openTabUrls, onFeedback }) {
    // --- State ---
    const [isEditingTitle, setIsEditingTitle] = useState(false);
    const [editedTitle, setEditedTitle] = useState(project.title);

    const [isEditingContent, setIsEditingContent] = useState(false);
    const [editedSummary, setEditedSummary] = useState(project.summary || '');
    const [editedTakeaways, setEditedTakeaways] = useState(project.key_insights || project.takeaways || []);
    const [editedNextSteps, setEditedNextSteps] = useState(project.next_steps || project.nextSteps || []);

    const [shouldArchive, setShouldArchive] = useState(project.should_archive || project.shouldArchive || false);
    const [timeSensitive, setTimeSensitive] = useState(project.time_sensitive || project.timeSensitive || false);

    const [editingTabId, setEditingTabId] = useState(null);
    const [editTabTitle, setEditTabTitle] = useState('');

    const [isSplitMode, setIsSplitMode] = useState(false);
    const [selectedTabIds, setSelectedTabIds] = useState([]);

    // --- Handlers: Split Mode ---
    const toggleSplitMode = () => {
        setIsSplitMode(!isSplitMode);
        setSelectedTabIds([]);
    };

    const toggleTabSelection = (tabId) => {
        setSelectedTabIds(prev =>
            prev.includes(tabId) ? prev.filter(id => id !== tabId) : [...prev, tabId]
        );
    };

    const handleSplit = () => {
        if (onSplitTabs) {
            onSplitTabs(selectedTabIds);
            setIsSplitMode(false);
            setSelectedTabIds([]);
        }
    };

    // --- Handlers: Tab Editing ---
    const startEditingTab = (tab) => {
        setEditingTabId(tab.id);
        setEditTabTitle(tab.title);
    };

    // --- Handlers: Content Edit ---
    const handleSaveContent = () => {
        onUpdateProject({
            ...project,
            summary: editedSummary,
            key_insights: editedTakeaways.filter(t => t.trim() !== ''),
            takeaways: editedTakeaways.filter(t => t.trim() !== ''),
            next_steps: editedNextSteps.filter(t => t.trim() !== ''),
            nextSteps: editedNextSteps.filter(t => t.trim() !== ''),
            should_archive: shouldArchive,
            time_sensitive: timeSensitive
        });
        setIsEditingContent(false);
        analytics.track('edit_content', { projectId: project.id, type: 'summary_section' });
    };

    const handleSaveTitle = () => {
        if (editedTitle.trim() !== project.title) {
            onUpdateProject({ ...project, title: editedTitle });
            analytics.track('edit_content', { projectId: project.id, type: 'project_title' });
        }
        setIsEditingTitle(false);
    };

    // --- Handlers: Tab Rename ---
    const saveTabRename = (tabId) => {
        if (editTabTitle.trim() !== '') {
            onUpdateTab(project.id, tabId, { title: editTabTitle });
            analytics.track('edit_content', { projectId: project.id, type: 'tab_title' });
        }
        setEditingTabId(null);
    };

    // --- Handlers: Feedback ---
    const [feedbackGiven, setFeedbackGiven] = useState(false);
    const [feedbackSentiment, setFeedbackSentiment] = useState(null);
    const [feedbackComment, setFeedbackComment] = useState('');
    const [feedbackEmail, setFeedbackEmail] = useState('');
    const [showCommentBox, setShowCommentBox] = useState(false);

    const handleFeedback = (isHelpful) => {
        setFeedbackSentiment(isHelpful);
        setShowCommentBox(true);
    };

    const submitFeedback = () => {
        if (onFeedback) {
            onFeedback(project.id, feedbackSentiment, feedbackComment.trim());
        }

        submitFeedbackToGoogleForms({
            projectName: project.title,
            isHelpful: feedbackSentiment,
            comment: feedbackComment.trim(),
            email: feedbackEmail.trim()
        });

        setFeedbackGiven(true);
        setShowCommentBox(false);
    };

    // Helper: Make URLs clickable
    const renderContentWithLinks = (text) => {
        if (!text) return '';
        const urlRegex = /(https?:\/\/[^\s]+)/g;
        const parts = text.split(urlRegex);

        return parts.map((part, i) => {
            if (part.match(urlRegex)) {
                return (
                    <a
                        key={i}
                        href={part}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-indigo-400 hover:underline break-all"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {part}
                    </a>
                );
            }
            return part;
        });
    };

    return (
        <div className="max-w-4xl mx-auto bg-[var(--bg-main)] text-[var(--text-main)] min-h-screen transition-colors duration-200">
            {/* Top Bar Header */}
            <div className="px-4 py-3 border-b border-[var(--border-main)] flex items-center gap-3 bg-[var(--bg-main)] sticky top-0 z-10 shadow-sm">
                <button
                    onClick={onBack}
                    className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)] transition-colors"
                    title="Back to Projects"
                >
                    <ArrowLeft className="w-5 h-5" />
                </button>

                <div className="flex-1 min-w-0 flex items-center gap-2">
                    {isEditingTitle ? (
                        <input
                            type="text"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            onBlur={handleSaveTitle}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                            className="font-bold text-sm text-[var(--text-main)] border-b-2 border-indigo-500 outline-none w-full bg-transparent"
                            autoFocus
                        />
                    ) : (
                        <h2 className="font-bold text-sm text-[var(--text-main)] truncate cursor-pointer hover:underline decoration-dashed" onClick={() => setIsEditingTitle(true)}>
                            {project.title}
                        </h2>
                    )}
                    {!isEditingTitle && (
                        <Pencil className="w-3.5 h-3.5 text-[var(--text-muted)] cursor-pointer hover:text-[var(--text-main)] transition-colors" onClick={() => setIsEditingTitle(true)} />
                    )}
                    <span className="text-[10px] font-mono text-[var(--text-subtle)] px-1.5 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                        {project.tabs.length} tabs
                    </span>
                </div>

                <button
                    onClick={() => onResume(project)}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all whitespace-nowrap"
                >
                    <RotateCcw className="w-3.5 h-3.5" /> Restore Session
                </button>
            </div>

            <div className="p-4 pb-20 space-y-6">
                {/* AI Summary Panel */}
                <div className="bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-main)] shadow-sm space-y-3">
                    <div className="flex items-start gap-3">
                        <div className="w-9 h-9 bg-indigo-500/10 rounded-xl flex items-center justify-center flex-shrink-0 border border-indigo-500/20 text-indigo-400">
                            <FileText className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                                <h4 className="font-semibold text-xs text-[var(--text-main)] uppercase tracking-wider">Summary of Your Work</h4>
                                {project.aiProvider && (
                                    <span className="text-[9px] font-mono font-medium px-2 py-0.5 rounded-full border bg-cyan-500/10 text-cyan-400 border-cyan-500/20">
                                        ⚡ {project.aiProvider}
                                    </span>
                                )}
                            </div>

                            {!isEditingContent && (
                                <div className="flex gap-2 mt-2">
                                    <button
                                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[var(--bg-card-quote)] text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/10 transition-colors flex items-center gap-1"
                                        onClick={() => onReanalyze && onReanalyze(project.id)}
                                        title="Re-analyze with AI"
                                    >
                                        <Sparkles className="w-3 h-3" /> Re-analyze
                                    </button>
                                    <button
                                        className="px-2.5 py-1 rounded-lg text-xs font-medium bg-[var(--bg-card-quote)] text-[var(--text-muted)] border border-[var(--border-main)] hover:text-[var(--text-main)] transition-colors flex items-center gap-1"
                                        onClick={() => setIsEditingContent(true)}
                                    >
                                        <Pencil className="w-3 h-3" /> Edit
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-[var(--bg-card-quote)] rounded-xl p-3.5 border border-[var(--border-subtle)] space-y-3">
                        {isEditingContent ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="text-[10px] font-mono text-[var(--text-muted)] uppercase block mb-1">Summary</label>
                                    <textarea
                                        className="w-full p-2 border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] rounded-xl text-xs outline-none focus:border-indigo-500"
                                        rows={3}
                                        value={editedSummary}
                                        onChange={(e) => setEditedSummary(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-[10px] font-mono text-[var(--text-muted)] uppercase block mb-1">Key Takeaways</label>
                                    <div className="space-y-2">
                                        {editedTakeaways.map((item, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <input
                                                    className="flex-1 p-1.5 border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] rounded-lg text-xs outline-none focus:border-indigo-500"
                                                    value={item}
                                                    onChange={(e) => {
                                                        const newItems = [...editedTakeaways];
                                                        newItems[idx] = e.target.value;
                                                        setEditedTakeaways(newItems);
                                                    }}
                                                />
                                                <button onClick={() => setEditedTakeaways(editedTakeaways.filter((_, i) => i !== idx))} className="text-red-400 p-1">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => setEditedTakeaways([...editedTakeaways, ''])}
                                            className="px-2.5 py-1 text-xs font-medium bg-[var(--bg-surface)] text-indigo-400 border border-indigo-500/20 rounded-lg hover:bg-indigo-500/10 flex items-center gap-1"
                                        >
                                            <Plus className="w-3 h-3" /> Add Takeaway
                                        </button>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] font-mono text-[var(--text-muted)] uppercase block mb-1">Next Steps</label>
                                    <div className="space-y-2">
                                        {editedNextSteps.map((item, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <input
                                                    className="flex-1 p-1.5 border border-[var(--border-main)] bg-[var(--bg-surface)] text-[var(--text-main)] rounded-lg text-xs outline-none focus:border-indigo-500"
                                                    value={item}
                                                    onChange={(e) => {
                                                        const newItems = [...editedNextSteps];
                                                        newItems[idx] = e.target.value;
                                                        setEditedNextSteps(newItems);
                                                    }}
                                                />
                                                <button onClick={() => setEditedNextSteps(editedNextSteps.filter((_, i) => i !== idx))} className="text-red-400 p-1">
                                                    <X className="w-4 h-4" />
                                                </button>
                                            </div>
                                        ))}
                                        <button
                                            onClick={() => setEditedNextSteps([...editedNextSteps, ''])}
                                            className="px-2.5 py-1 text-xs font-medium bg-[var(--bg-surface)] text-indigo-400 border border-indigo-500/20 rounded-lg hover:bg-indigo-500/10 flex items-center gap-1"
                                        >
                                            <Plus className="w-3 h-3" /> Add Next Step
                                        </button>
                                    </div>
                                </div>
                                <div className="flex gap-2 justify-end pt-2">
                                    <button
                                        onClick={() => setIsEditingContent(false)}
                                        className="px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-lg border border-[var(--border-main)]"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleSaveContent}
                                        className="px-3 py-1.5 text-xs font-semibold bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 shadow-sm"
                                    >
                                        Save Changes
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {/* Main Summary */}
                                <div>
                                    <p className="text-xs text-[var(--text-main)] leading-relaxed">
                                        {project.summary ? renderContentWithLinks(project.summary) : "Generating summary..."}
                                    </p>
                                </div>

                                {/* Key Insights */}
                                {(project.key_insights || project.keyInsights || project.takeaways)?.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                        {(project.key_insights || project.keyInsights || project.takeaways).map((insight, idx) => (
                                            <div key={idx} className="bg-[var(--bg-surface)] px-2.5 py-1 rounded-lg text-[11px] text-[var(--text-muted)] border border-[var(--border-subtle)] font-medium">
                                                {renderContentWithLinks(insight)}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Next Steps */}
                                {(project.next_steps || project.nextSteps)?.length > 0 && (
                                    <div className="pt-2 border-t border-[var(--border-subtle)]">
                                        <h4 className="text-[11px] font-semibold text-[var(--text-muted)] mb-2 uppercase tracking-wider">
                                            Next Steps
                                        </h4>
                                        <div className="space-y-1.5">
                                            {(project.next_steps || project.nextSteps).map((step, idx) => (
                                                <label key={idx} className="flex items-start gap-2 text-xs text-[var(--text-main)] cursor-pointer hover:opacity-80">
                                                    <input type="checkbox" className="mt-0.5 rounded border-[var(--border-main)] text-indigo-600 focus:ring-indigo-500" />
                                                    <span className="leading-snug">{renderContentWithLinks(step)}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Archive Suggestion */}
                                {(project.should_archive || project.shouldArchive) && (
                                    <button className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs text-[var(--text-muted)] border border-dashed border-[var(--border-main)] hover:border-indigo-500 hover:text-indigo-400 transition-colors">
                                        <Archive className="w-3.5 h-3.5" />
                                        Archive this group
                                    </button>
                                )}

                                {/* Time-Sensitive Badge */}
                                {(project.time_sensitive || project.timeSensitive) && (
                                    <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                        <Clock className="w-3 h-3" /> Time-sensitive
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Tab List Header */}
                <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-xs text-[var(--text-main)] uppercase tracking-wider">Tabs in this Project</h3>
                    {!isSplitMode ? (
                        <button
                            onClick={toggleSplitMode}
                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-[var(--bg-surface)] text-indigo-400 border border-indigo-500/20 hover:bg-indigo-500/10 transition-colors flex items-center gap-1"
                        >
                            <Split className="w-3.5 h-3.5" /> Split Tabs
                        </button>
                    ) : (
                        <div className="flex gap-2">
                            <button
                                onClick={handleSplit}
                                disabled={selectedTabIds.length === 0}
                                className="px-3 py-1 rounded-lg text-xs font-semibold bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50"
                            >
                                Confirm Split ({selectedTabIds.length})
                            </button>
                            <button
                                onClick={toggleSplitMode}
                                className="px-2.5 py-1 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-main)]"
                            >
                                Cancel
                            </button>
                        </div>
                    )}
                </div>

                {/* Tab List */}
                <div className="space-y-2">
                    {project.tabs.map((tab, idx) => {
                        const isActive = openTabUrls?.has(tab.url);
                        return (
                            <div
                                key={tab.id || idx}
                                className={`flex items-center gap-3 p-3 rounded-xl border transition-all bg-[var(--bg-surface)] ${
                                    isSplitMode && selectedTabIds.includes(tab.id)
                                        ? 'border-indigo-500 ring-2 ring-indigo-500/50'
                                        : 'border-[var(--border-main)] hover:border-indigo-500/40'
                                } ${!isSplitMode && editingTabId !== tab.id ? 'cursor-pointer' : ''}`}
                                onClick={(e) => {
                                    if (isSplitMode) {
                                        toggleTabSelection(tab.id);
                                    } else if (editingTabId !== tab.id) {
                                        chrome.tabs.create({ url: tab.url, active: true });
                                    }
                                }}
                            >
                                {isSplitMode && (
                                    <input
                                        type="checkbox"
                                        checked={selectedTabIds.includes(tab.id)}
                                        onChange={() => toggleTabSelection(tab.id)}
                                        className="w-4 h-4 text-indigo-600 rounded border-[var(--border-main)] focus:ring-indigo-500"
                                    />
                                )}

                                <div className="w-5 h-5 flex-shrink-0 flex items-center justify-center">
                                    {tab.favIconUrl ? (
                                        <img src={tab.favIconUrl} alt="" className="w-4 h-4 rounded-sm" />
                                    ) : (
                                        <span className="text-sm">📄</span>
                                    )}
                                </div>

                                <div className="flex-1 min-w-0">
                                    {editingTabId === tab.id ? (
                                        <input
                                            className="w-full text-xs p-1 border border-[var(--border-main)] bg-[var(--bg-card-quote)] text-[var(--text-main)] rounded focus:border-indigo-500 outline-none"
                                            value={editTabTitle}
                                            onChange={(e) => setEditTabTitle(e.target.value)}
                                            onBlur={() => saveTabRename(tab.id)}
                                            onKeyDown={(e) => e.key === 'Enter' && saveTabRename(tab.id)}
                                            autoFocus
                                        />
                                    ) : (
                                        <div className="text-xs font-semibold text-[var(--text-main)] truncate group flex items-center gap-2">
                                            <span className="truncate">{tab.title}</span>
                                            <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded flex-shrink-0 ${
                                                isActive
                                                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                                                    : 'bg-[var(--bg-card-quote)] text-[var(--text-subtle)] border border-[var(--border-subtle)]'
                                            }`}>
                                                {isActive ? 'Active' : 'Saved'}
                                            </span>
                                            {!isSplitMode && (
                                                <Pencil
                                                    className="w-3 h-3 text-[var(--text-subtle)] opacity-0 group-hover:opacity-100 cursor-pointer hover:text-indigo-400 transition-opacity"
                                                    onClick={(e) => { e.stopPropagation(); startEditingTab(tab); }}
                                                />
                                            )}
                                        </div>
                                    )}
                                    <div className="text-[10px] text-[var(--text-subtle)] truncate font-mono mt-0.5">{tab.url}</div>
                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Feedback Section */}
                <div className="mt-8 bg-[var(--bg-surface)] rounded-2xl p-4 border border-[var(--border-main)] text-center">
                    {feedbackGiven ? (
                        <p className="text-xs text-[var(--text-muted)] italic flex items-center justify-center gap-2 font-medium">
                            <span className="text-sm">{feedbackSentiment ? '👍' : '👎'}</span>
                            Thanks for your feedback!
                        </p>
                    ) : showCommentBox ? (
                        <div className="space-y-3">
                            <p className="text-xs text-[var(--text-main)] font-medium">
                                {feedbackSentiment ? '😊 Glad it helped!' : '😔 Sorry about that.'}
                                <span className="text-[var(--text-subtle)] ml-1">Any details? (optional)</span>
                            </p>
                            <div className="flex flex-col gap-2 max-w-md mx-auto">
                                <input
                                    type="text"
                                    value={feedbackComment}
                                    onChange={(e) => setFeedbackComment(e.target.value)}
                                    placeholder={feedbackSentiment ? 'What was most useful?' : 'What could be better?'}
                                    className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] text-[var(--text-main)] rounded-xl outline-none focus:border-indigo-500"
                                    autoFocus
                                />
                                <input
                                    type="email"
                                    value={feedbackEmail}
                                    onChange={(e) => setFeedbackEmail(e.target.value)}
                                    placeholder="Your email (optional)"
                                    className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] text-[var(--text-main)] rounded-xl outline-none focus:border-indigo-500"
                                    onKeyDown={(e) => e.key === 'Enter' && submitFeedback()}
                                />
                                <button
                                    onClick={submitFeedback}
                                    className="w-full py-2 text-xs font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-xl shadow-md active:scale-95 transition-all flex items-center justify-center gap-1.5"
                                >
                                    Send Feedback <Send className="w-3.5 h-3.5 inline" />
                                </button>
                            </div>
                            <button
                                onClick={submitFeedback}
                                className="text-[10px] text-[var(--text-subtle)] hover:text-[var(--text-muted)] transition-colors"
                            >
                                Skip
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="text-xs font-semibold text-[var(--text-main)] mb-3">Is this grouping helpful?</p>
                            <div className="flex justify-center gap-3">
                                <button
                                    className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-card-quote)] text-[var(--text-main)] border border-[var(--border-main)] hover:bg-emerald-500/10 hover:text-emerald-400 hover:border-emerald-500/30 transition-all flex items-center gap-1.5 shadow-sm"
                                    onClick={() => handleFeedback(true)}
                                >
                                    <ThumbsUp className="w-3.5 h-3.5 text-emerald-400" /> Yes
                                </button>
                                <button
                                    className="px-4 py-1.5 rounded-xl text-xs font-semibold bg-[var(--bg-card-quote)] text-[var(--text-main)] border border-[var(--border-main)] hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/30 transition-all flex items-center gap-1.5 shadow-sm"
                                    onClick={() => handleFeedback(false)}
                                >
                                    <ThumbsDown className="w-3.5 h-3.5 text-rose-400" /> No
                                </button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
