import React from 'react';
import { Sparkles } from 'lucide-react';

export function InsightPanel({ insights }) {
    if (!insights) return null;

    return (
        <div className="mb-6 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl border border-indigo-100 p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="text-lg font-bold text-gray-900">Project Detected</h3>
            </div>

            {insights.summary && (
                <p className="text-sm text-gray-700 leading-relaxed mb-4">
                    {insights.summary}
                </p>
            )}

            {insights.nextSteps && insights.nextSteps.length > 0 && (
                <div className="bg-white/60 rounded-lg p-3 backdrop-blur-sm border border-indigo-50">
                    <h4 className="text-xs font-bold text-indigo-800 uppercase tracking-wider mb-2">Suggested Actions</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
                        {insights.nextSteps.map((step, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                                <span className="flex-shrink-0 w-1.5 h-1.5 mt-2 rounded-full bg-indigo-400" />
                                <span>{step}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}

export default InsightPanel;
