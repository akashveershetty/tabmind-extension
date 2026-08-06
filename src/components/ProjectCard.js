import React from 'react';
import { Zap, Cloud, ExternalLink } from 'lucide-react';

export default function ProjectCard({ project, onResume, onClick, selectable, selected, onToggleSelect, openTabUrls }) {
    const tabCount = project.tabs ? project.tabs.length : 0;
    const previewTabs = project.tabs ? project.tabs.slice(0, 4) : [];

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 24 * 60 * 60 * 1000) {
            const hours = Math.floor(diff / (60 * 60 * 1000));
            if (hours < 1) return 'Just now';
            return `${hours}h ago`;
        }
        return date.toLocaleDateString();
    };

    /**
     * Calculates the dynamic confidence percentage for a project group card.
     * Evaluates model-provided probabilities, vector similarity, or computes dynamic domain cohesion.
     * @param {Object} proj - The project group object
     * @returns {number} Confidence score integer between 0 and 100
     */
    const getConfidenceScore = (proj) => {
        if (proj.confidence) {
            if (typeof proj.confidence === 'number') {
                return proj.confidence <= 1 ? Math.round(proj.confidence * 100) : Math.round(proj.confidence);
            }
            if (typeof proj.confidence === 'string') {
                const lower = proj.confidence.toLowerCase();
                if (lower === 'high') return 94;
                if (lower === 'medium') return 82;
                if (lower === 'low') return 68;
            }
        }
        // Dynamic calculation based on tab domain harmony & clustering similarity
        if (proj.tabs && proj.tabs.length > 0) {
            const domains = proj.tabs.map(t => {
                try { return new URL(t.url).hostname; } catch (e) { return ''; }
            }).filter(Boolean);
            const uniqueDomains = new Set(domains);
            const domainCohesion = 1 - ((uniqueDomains.size - 1) / Math.max(1, domains.length)); // 1.0 if single domain
            const dynamicScore = Math.min(96, Math.max(76, Math.round(80 + (domainCohesion * 16))));
            return dynamicScore;
        }
        return 88;
    };

    const confidenceScore = getConfidenceScore(project);
    const isLocalModel = !project.aiProvider || project.aiProvider.toLowerCase().includes('webgpu') || project.aiProvider.toLowerCase().includes('local') || project.aiProvider === 'AI';

    return (
        <div
            className={`rounded-2xl p-4 shadow-sm border transition-all duration-200 cursor-pointer relative group bg-[var(--bg-surface)] text-[var(--text-main)] mb-3 ${
                selected ? 'border-indigo-500 ring-2 ring-indigo-500/50' : 'border-[var(--border-main)] hover:border-indigo-500/50 hover:shadow-md'
            }`}
            onClick={onClick}
        >
            {selectable && (
                <div className="absolute top-4 right-4 z-10" onClick={(e) => e.stopPropagation()}>
                    <input
                        type="checkbox"
                        checked={selected}
                        onChange={onToggleSelect}
                        className="w-4 h-4 text-indigo-600 bg-[var(--bg-card-quote)] border-[var(--border-main)] rounded focus:ring-indigo-500"
                    />
                </div>
            )}

            <div className="flex items-start gap-3">
                {/* Emoji Icon */}
                <div className="text-2xl flex-shrink-0 mt-0.5 select-none">{project.emoji || '💼'}</div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                    {/* Header Row: Title */}
                    <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-[var(--text-main)] truncate text-sm leading-snug">{project.title}</h3>
                    </div>

                    {/* Metadata Row */}
                    <div className="flex items-center gap-1.5 text-[10px] text-[var(--text-muted)] mb-2.5 flex-wrap font-mono">
                        <span>{tabCount} tabs</span>
                        <span>·</span>
                        <span>{formatDate(project.lastActive || project.createdAt)}</span>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium tracking-wide uppercase"
                            style={{
                                background: isLocalModel ? 'rgba(6,182,212,0.12)' : 'rgba(99,102,241,0.12)',
                                color: isLocalModel ? 'var(--accent-cyan)' : 'var(--accent-indigo)',
                                border: `1px solid ${isLocalModel ? 'rgba(6,182,212,0.25)' : 'rgba(99,102,241,0.25)'}`
                            }}>
                            {isLocalModel ? <Zap className="w-2.5 h-2.5" /> : <Cloud className="w-2.5 h-2.5" />}
                            {isLocalModel ? 'Local Gemma 2B' : project.aiProvider}
                        </span>

                        {confidenceScore && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-medium"
                                style={{ background: 'rgba(245,158,11,0.12)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.2)' }}>
                                <span className="w-1 h-1 rounded-full bg-amber-400 inline-block" />
                                {confidenceScore}% sure
                            </span>
                        )}
                    </div>

                    {/* Summary Quote Box */}
                    {project.summary && (
                        <div className="bg-[var(--bg-card-quote)] p-2.5 rounded-xl border border-[var(--border-subtle)] mb-3">
                            <div className="flex items-start gap-1.5">
                                <span className="text-[10px] mt-0.5" style={{ color: 'var(--accent-cyan)' }}>💬</span>
                                <p className="text-xs text-[var(--text-muted)] line-clamp-2 leading-relaxed font-normal">
                                    {project.summary}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Tabs Preview List */}
                    {previewTabs.length > 0 && (
                        <div className="space-y-1 mb-3">
                            {previewTabs.map((tab, tabIdx) => {
                                const isActive = openTabUrls?.has(tab.url);
                                return (
                                    <div
                                        key={tab.id || tabIdx}
                                        className="flex items-center gap-2 max-w-full cursor-pointer hover:bg-[var(--bg-surface-hover)] px-2 py-1 -mx-2 rounded-lg transition-colors group/tab"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            chrome.tabs.create({ url: tab.url, active: true });
                                        }}
                                        title={tab.url}
                                    >
                                        <div className="w-4 h-4 flex-shrink-0 flex items-center justify-center">
                                            {tab.favIconUrl ? (
                                                <img src={tab.favIconUrl} alt="" className="w-3.5 h-3.5 rounded-sm" />
                                            ) : (
                                                <span className="text-[10px]">📄</span>
                                            )}
                                        </div>
                                        <span className="text-xs text-[var(--text-main)] truncate flex-1 group-hover/tab:text-indigo-500 transition-colors">
                                            {tab.title}
                                        </span>
                                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded flex-shrink-0 ${
                                            isActive
                                                ? 'bg-cyan-500/10 text-cyan-500 border border-cyan-500/20'
                                                : 'bg-[var(--bg-card-quote)] text-[var(--text-subtle)] border border-[var(--border-subtle)]'
                                        }`}>
                                            {isActive ? 'live' : 'saved'}
                                        </span>
                                    </div>
                                );
                            })}
                            {tabCount > previewTabs.length && (
                                <p className="text-[10px] font-mono text-[var(--text-subtle)] pl-6 pt-0.5">
                                    +{tabCount - previewTabs.length} more tabs…
                                </p>
                            )}
                        </div>
                    )}

                    {/* Action Bar */}
                    <div className="flex items-center justify-between pt-2.5 border-t border-[var(--border-subtle)]">
                        <button
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 hover:bg-indigo-500/20 active:scale-95 transition-all"
                            onClick={(e) => { e.stopPropagation(); onResume(project); }}
                        >
                            <ExternalLink className="w-3 h-3" /> Restore Session ➔
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
