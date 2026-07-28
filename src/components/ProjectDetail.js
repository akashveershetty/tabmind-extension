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
    // ...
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
        // 1. Submit to local storage / analytics (existing flow)
        if (onFeedback) {
            onFeedback(project.id, feedbackSentiment, feedbackComment.trim());
        }

        // 2. Submit to Google Forms (New Integration)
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
        // Simple regex for URLs starting with http:// or https://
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
                        className="text-blue-600 hover:underline break-all"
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
        <div className="max-w-4xl mx-auto bg-white min-h-screen">
            {/* Header */}
            <div className="px-4 py-3 border-b border-gray-100 flex items-center gap-3 bg-white sticky top-0 z-10 shadow-sm">
                <Button variant="ghost" size="icon" onClick={onBack}>
                    <ArrowLeft className="w-5 h-5" />
                </Button>
                <div className="flex-1 min-w-0 flex items-center gap-2">
                    {isEditingTitle ? (
                        <input
                            type="text"
                            value={editedTitle}
                            onChange={(e) => setEditedTitle(e.target.value)}
                            onBlur={handleSaveTitle}
                            onKeyDown={(e) => e.key === 'Enter' && handleSaveTitle()}
                            className="font-bold text-gray-900 border-b-2 border-primary outline-none w-full bg-transparent"
                            autoFocus
                        />
                    ) : (
                        <h2 className="font-bold text-gray-900 truncate cursor-pointer hover:underline decoration-dashed" onClick={() => setIsEditingTitle(true)}>
                            {project.title}
                        </h2>
                    )}
                    {!isEditingTitle && (
                        <Pencil className="w-4 h-4 text-gray-400 cursor-pointer opacity-0 hover:opacity-100 transition-opacity" onClick={() => setIsEditingTitle(true)} />
                    )}
                    <p className="text-xs text-gray-500 ml-2">{project.tabs.length} tabs</p>
                </div>
                <Button size="sm" onClick={() => onResume(project)} className="bg-blue-600 hover:bg-blue-700">
                    <RotateCcw className="w-4 h-4 mr-1" /> Restore Session
                </Button>
            </div>

            <div className="p-4 pb-20">
                {/* AI Summary Panel */}
                <div className="bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl p-5 border-2 border-blue-200 mb-6 relative group">
                    <div className="flex items-start gap-3 mb-4">
                        <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0">
                            <FileText className="w-5 h-5 text-blue-600" />
                        </div>
                        <div className="flex-1">
                            <div className="flex items-center justify-between gap-2 mb-2">
                                <h4 className="font-semibold text-gray-900">Summary of Your Work</h4>
                                {project.aiProvider && (
                                    <span className="text-[10px] font-semibold text-purple-700 bg-purple-100/80 px-2 py-0.5 rounded-full border border-purple-200">
                                        ⚡ {project.aiProvider}
                                    </span>
                                )}
                            </div>

                            {!isEditingContent && (
                                <div className="flex gap-2">
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="bg-white/50 hover:bg-white text-blue-600 h-8 text-xs"
                                        onClick={() => onReanalyze && onReanalyze(project.id)}
                                        title="Re-analyze with AI"
                                    >
                                        <Sparkles className="w-3.5 h-3.5 mr-1" />
                                        Re-analyze
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        className="bg-white/50 hover:bg-white text-blue-600 h-8 text-xs"
                                        onClick={() => setIsEditingContent(true)}
                                    >
                                        <Pencil className="w-3.5 h-3.5 mr-1" />
                                        Edit
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="bg-white rounded-lg p-4 space-y-3">
                        {isEditingContent ? (
                            <div className="space-y-4">
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Summary</label>
                                    <textarea
                                        className="w-full p-2 border rounded-md text-sm mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                        rows={3}
                                        value={editedSummary}
                                        onChange={(e) => setEditedSummary(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Key Takeaways</label>
                                    <div className="space-y-2 mt-1">
                                        {editedTakeaways.map((item, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <input
                                                    className="flex-1 p-1.5 border rounded text-sm"
                                                    value={item}
                                                    onChange={(e) => {
                                                        const newItems = [...editedTakeaways];
                                                        newItems[idx] = e.target.value;
                                                        setEditedTakeaways(newItems);
                                                    }}
                                                />
                                                <button onClick={() => setEditedTakeaways(editedTakeaways.filter((_, i) => i !== idx))}>
                                                    <X className="w-4 h-4 text-red-500" />
                                                </button>
                                            </div>
                                        ))}
                                        <Button variant="outline" size="sm" onClick={() => setEditedTakeaways([...editedTakeaways, ''])}>
                                            <Plus className="w-3 h-3 mr-1" /> Add
                                        </Button>
                                    </div>
                                </div>
                                <div>
                                    <label className="text-xs font-semibold text-gray-500 uppercase">Next Steps</label>
                                    <div className="space-y-2 mt-1">
                                        {editedNextSteps.map((item, idx) => (
                                            <div key={idx} className="flex gap-2">
                                                <input
                                                    className="flex-1 p-1.5 border rounded text-sm"
                                                    value={item}
                                                    onChange={(e) => {
                                                        const newItems = [...editedNextSteps];
                                                        newItems[idx] = e.target.value;
                                                        setEditedNextSteps(newItems);
                                                    }}
                                                />
                                                <button onClick={() => setEditedNextSteps(editedNextSteps.filter((_, i) => i !== idx))}>
                                                    <X className="w-4 h-4 text-red-500" />
                                                </button>
                                            </div>
                                        ))}
                                        <Button variant="outline" size="sm" onClick={() => setEditedNextSteps([...editedNextSteps, ''])}>
                                            <Plus className="w-3 h-3 mr-1" /> Add
                                        </Button>
                                    </div>
                                </div>
                                <div className="flex gap-2 justify-end pt-2">
                                    <Button variant="outline" size="sm" onClick={() => setIsEditingContent(false)}>Cancel</Button>
                                    <Button size="sm" onClick={handleSaveContent}>Save Changes</Button>
                                </div>
                            </div>
                        ) : (
                            <div className="ai-summary border-0 bg-transparent p-0 shadow-none">
                                {/* Main Summary */}
                                <div className="summary-main">
                                    <p className="text-base leading-relaxed">
                                        {project.summary ? renderContentWithLinks(project.summary) : "Generating summary..."}
                                    </p>
                                </div>

                                {/* Key Insights - Subtle Pills */}
                                {(project.key_insights || project.keyInsights || project.takeaways)?.length > 0 && (
                                    <div className="insights-compact">
                                        {(project.key_insights || project.keyInsights || project.takeaways).map((insight, idx) => (
                                            <div key={idx} className="insight-pill">
                                                {renderContentWithLinks(insight)}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {/* Next Steps - Checkboxes */}
                                {(project.next_steps || project.nextSteps)?.length > 0 && (
                                    <div className="next-steps-primary mt-4">
                                        <h4 className="text-sm font-medium text-gray-700 mb-2">
                                            Next steps
                                        </h4>
                                        <div className="steps-checklist">
                                            {(project.next_steps || project.nextSteps).map((step, idx) => (
                                                <label key={idx} className="step-checkbox">
                                                    <input type="checkbox" className="rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                                    <span>{renderContentWithLinks(step)}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Archive Suggestion */}
                                {(project.should_archive || project.shouldArchive) && (
                                    <button className="archive-suggestion">
                                        <Archive className="w-4 h-4" />
                                        Archive this group
                                    </button>
                                )}

                                {/* Time-Sensitive Badge */}
                                {(project.time_sensitive || project.timeSensitive) && (
                                    <div className="badge-urgent">
                                        <Clock className="w-3 h-3" />
                                        Time-sensitive
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Tab List Header */}
                <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="font-semibold text-gray-900">Tabs in this Project</h3>
                    {!isSplitMode ? (
                        <Button variant="outline" size="sm" onClick={toggleSplitMode} className="text-xs h-8">
                            <Split className="w-4 h-4 mr-1" /> Split Tabs
                        </Button>
                    ) : (
                        <div className="flex gap-2">
                            <Button size="sm" onClick={handleSplit} disabled={selectedTabIds.length === 0} className="h-8 text-xs bg-blue-600 text-white hover:bg-blue-700">
                                Confirm Split ({selectedTabIds.length})
                            </Button>
                            <Button variant="ghost" size="sm" onClick={toggleSplitMode} className="h-8 text-xs">
                                Cancel
                            </Button>
                        </div>
                    )}
                </div>

                {/* Tab List */}
                <div className="space-y-2">
                    {project.tabs.map((tab, idx) => (
                        <div
                            key={tab.id || idx}
                            className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${isSplitMode && selectedTabIds.includes(tab.id) ? 'border-primary bg-blue-50' : 'border-gray-100 bg-gray-50'
                                } ${!isSplitMode && editingTabId !== tab.id ? 'cursor-pointer hover:border-blue-300 hover:shadow-sm' : ''}`}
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
                                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                                />
                            )}

                            {tab.favIconUrl ? (
                                <img src={tab.favIconUrl} alt="" className="w-5 h-5 flex-shrink-0" />
                            ) : (
                                <span className="text-lg">📄</span>
                            )}

                            <div className="flex-1 min-w-0">
                                {editingTabId === tab.id ? (
                                    <input
                                        className="w-full text-sm p-1 border rounded focus:ring-2 focus:ring-blue-500 outline-none"
                                        value={editTabTitle}
                                        onChange={(e) => setEditTabTitle(e.target.value)}
                                        onBlur={() => saveTabRename(tab.id)}
                                        onKeyDown={(e) => e.key === 'Enter' && saveTabRename(tab.id)}
                                        autoFocus
                                    />
                                ) : (
                                    <div className="text-sm font-medium text-gray-900 truncate group flex items-center gap-2">
                                        {tab.title}
                                        {openTabUrls && (
                                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium border ${openTabUrls.has(tab.url)
                                                ? 'bg-green-50 text-green-700 border-green-200'
                                                : 'bg-gray-50 text-gray-500 border-gray-200'
                                                }`}>
                                                {openTabUrls.has(tab.url) ? 'Active' : 'Saved'}
                                            </span>
                                        )}
                                        {!isSplitMode && (
                                            <Pencil
                                                className="w-3 h-3 text-gray-400 opacity-0 group-hover:opacity-100 cursor-pointer hover:text-blue-600"
                                                onClick={() => startEditingTab(tab)}
                                            />
                                        )}
                                    </div>
                                )}
                                <div className="text-xs text-gray-500 truncate">{tab.url}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Feedback (US-6) */}
                <div className="mt-8 bg-gray-50 rounded-xl p-4 border border-gray-200 text-center">
                    {feedbackGiven ? (
                        <p className="text-sm text-gray-500 italic flex items-center justify-center gap-2">
                            <span className="text-lg">{feedbackSentiment ? '👍' : '👎'}</span>
                            Thanks for your feedback!
                        </p>
                    ) : showCommentBox ? (
                        <div className="space-y-3">
                            <p className="text-sm text-gray-600">
                                {feedbackSentiment ? '😊 Glad it helped!' : '😔 Sorry about that.'}
                                <span className="text-gray-400 ml-1">Any details? (optional)</span>
                            </p>
                            <div className="flex flex-col gap-2 max-w-md mx-auto">
                                <input
                                    type="text"
                                    value={feedbackComment}
                                    onChange={(e) => setFeedbackComment(e.target.value)}
                                    placeholder={feedbackSentiment ? 'What was most useful?' : 'What could be better?'}
                                    className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                                    autoFocus
                                />
                                <input
                                    type="email"
                                    value={feedbackEmail}
                                    onChange={(e) => setFeedbackEmail(e.target.value)}
                                    placeholder="Your email (optional)"
                                    className="w-full text-sm p-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                                    onKeyDown={(e) => e.key === 'Enter' && submitFeedback()}
                                />
                                <Button size="sm" onClick={submitFeedback} className="w-full bg-blue-600 text-white hover:bg-blue-700 mt-1">
                                    Send Feedback <Send className="w-3 h-3 ml-2 inline" />
                                </Button>
                            </div>
                            <button
                                onClick={submitFeedback}
                                className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
                            >
                                Skip
                            </button>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-gray-600 mb-3">Is this grouping helpful?</p>
                            <div className="flex justify-center gap-3">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 hover:bg-green-50 hover:text-green-600 hover:border-green-200"
                                    onClick={() => handleFeedback(true)}
                                >
                                    <ThumbsUp className="w-4 h-4" /> Yes
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-2 hover:bg-red-50 hover:text-red-600 hover:border-red-200"
                                    onClick={() => handleFeedback(false)}
                                >
                                    <ThumbsDown className="w-4 h-4" /> No
                                </Button>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
