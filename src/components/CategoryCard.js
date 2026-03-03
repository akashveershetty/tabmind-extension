import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

export function CategoryCard({ category, emoji, tabs, summary, nextSteps, isDraft }) {
    const [isExpanded, setIsExpanded] = useState(false);

    // If it's a draft, we don't show insights
    const showInsights = !isDraft && (summary || (nextSteps && nextSteps.length > 0));

    return (
        <div className={`mb-4 rounded-xl overflow-hidden transition-all duration-200 border ${isDraft
            ? 'bg-gray-50 border-dashed border-gray-300'
            : 'bg-white border-solid border-green-200 shadow-sm'
            }`}>
            {/* Header */}
            <div
                className="flex items-center p-4 cursor-pointer hover:bg-gray-50/50 transition-colors"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <span className="text-2xl mr-3">{emoji}</span>
                <div className="flex-1">
                    <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
                        {category}
                        {isDraft && (
                            <span
                                className="text-[10px] bg-red-100 text-red-800 px-2 py-0.5 rounded-full font-medium cursor-help flex items-center gap-1"
                                title={tabs.find(t => t.errorMessage)?.errorMessage || "AI Analysis Failed"}
                            >
                                ⚠️ {tabs.find(t => t.errorMessage)?.errorMessage?.substring(0, 20) || "AI Failed"}...
                            </span>
                        )}
                        {!isDraft && !isExpanded && showInsights && (
                            <span className="text-[10px] bg-green-100 text-green-800 px-2 py-0.5 rounded-full font-medium">
                                Insights Available
                            </span>
                        )}
                    </h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {tabs.length} {tabs.length === 1 ? 'tab' : 'tabs'}
                    </p>
                </div>
                <button className="text-gray-400 p-1 rounded-full hover:bg-gray-100">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </button>
            </div>

            {/* Expanded Content */}
            {isExpanded && (
                <div className="px-4 pb-4 border-t border-gray-100 bg-white">

                    {/* Insights Section */}
                    {showInsights && (
                        <div className="mb-4 mt-3 bg-blue-50/50 rounded-lg p-3 border border-blue-100">
                            {summary && (
                                <div className="mb-3">
                                    <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider mb-1">Summary</h4>
                                    <p className="text-sm text-gray-700 leading-relaxed">{summary}</p>
                                </div>
                            )}

                            {nextSteps && nextSteps.length > 0 && (
                                <div>
                                    <h4 className="text-xs font-bold text-green-700 uppercase tracking-wider mb-1">Next Steps</h4>
                                    <ul className="space-y-1">
                                        {nextSteps.map((step, i) => (
                                            <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                                                <span className="text-green-500 mt-1">•</span>
                                                <span>{step}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Tab List */}
                    <div className="space-y-1 mt-2">
                        {tabs.map(tab => (
                            <div key={tab.id} className="group flex items-center p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                {tab.favIconUrl ? (
                                    <img src={tab.favIconUrl} alt="" className="w-4 h-4 mr-3 object-contain opacity-80" />
                                ) : (
                                    <div className="w-4 h-4 mr-3 bg-gray-200 rounded-full" />
                                )}

                                <div className="flex-1 min-w-0 mr-3">
                                    <div className="text-sm text-gray-700 truncate group-hover:text-blue-600 transition-colors">
                                        {tab.title}
                                    </div>
                                    <div className="text-[10px] text-gray-400 truncate">
                                        {new URL(tab.url).hostname}
                                    </div>
                                </div>

                                <a
                                    href={tab.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-gray-300 hover:text-blue-600 opacity-0 group-hover:opacity-100 transition-all p-1"
                                >
                                    <ExternalLink className="w-4 h-4" />
                                </a>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

export default CategoryCard;
