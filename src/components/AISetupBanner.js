import React, { useState, useEffect } from 'react';
import { Zap, X, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';

export default function AISetupBanner() {
    const [visible, setVisible] = useState(false);
    const [expanded, setExpanded] = useState(false);

    useEffect(() => {
        // Only show if window.ai is NOT available AND user hasn't dismissed
        if (window.ai && window.ai.languageModel) {
            setVisible(false);
            return;
        }

        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.get(['ai_banner_dismissed'], (result) => {
                if (!result.ai_banner_dismissed) {
                    setVisible(true);
                }
            });
        }
    }, []);

    const handleDismiss = () => {
        setVisible(false);
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ ai_banner_dismissed: true });
        }
    };

    if (!visible) return null;

    return (
        <div className="mx-4 mb-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-xl border border-amber-200 overflow-hidden shadow-sm">
            {/* Header */}
            <div className="px-4 py-3 flex items-center justify-between">
                <div
                    className="flex items-center gap-2 flex-1 cursor-pointer"
                    onClick={() => setExpanded(!expanded)}
                >
                    <div className="w-7 h-7 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Zap className="w-4 h-4 text-amber-600" />
                    </div>
                    <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-800 leading-tight">
                            Get faster AI experience
                        </p>
                        <p className="text-[11px] text-gray-500 leading-tight mt-0.5">
                            Enable your browser's built-in AI for instant results
                        </p>
                    </div>
                    <button className="text-gray-400 ml-auto mr-1 flex-shrink-0">
                        {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                </div>
                <button
                    onClick={handleDismiss}
                    className="text-gray-400 hover:text-gray-600 p-1 rounded-lg hover:bg-amber-100 transition-colors flex-shrink-0"
                    title="Dismiss"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* Expandable Steps */}
            {expanded && (
                <div className="px-4 pb-4 pt-1 border-t border-amber-100">
                    <p className="text-xs text-gray-600 mb-3">
                        Chrome has a built-in AI model (Gemini Nano) that runs locally on your device —
                        faster and more private. Here's how to enable it:
                    </p>

                    <div className="space-y-2.5">
                        <Step number={1}>
                            Open a new tab and go to{' '}
                            <code className="bg-amber-100 px-1.5 py-0.5 rounded text-[11px] font-mono text-amber-800 select-all">
                                chrome://flags/#optimization-guide-on-device-model
                            </code>{' '}
                            and set it to <strong>Enabled BypassPerfRequirement</strong>
                        </Step>

                        <Step number={2}>
                            Then go to{' '}
                            <code className="bg-amber-100 px-1.5 py-0.5 rounded text-[11px] font-mono text-amber-800 select-all">
                                chrome://flags/#prompt-api-for-gemini-nano
                            </code>{' '}
                            and set it to <strong>Enabled</strong>
                        </Step>

                        <Step number={3}>
                            Restart Chrome, then go to{' '}
                            <code className="bg-amber-100 px-1.5 py-0.5 rounded text-[11px] font-mono text-amber-800 select-all">
                                chrome://components
                            </code>{' '}
                            and check that <strong>"Optimization Guide On Device Model"</strong> shows a version number.
                            If not, click "Check for update".
                        </Step>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                        <p className="text-[10px] text-gray-400 italic">
                            Wren AI already works with cloud AI — this is optional for extra speed.
                        </p>
                        <button
                            onClick={handleDismiss}
                            className="text-xs text-amber-700 hover:text-amber-900 font-medium px-3 py-1 rounded-lg hover:bg-amber-100 transition-colors"
                        >
                            Got it
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

function Step({ number, children }) {
    return (
        <div className="flex gap-2.5">
            <div className="w-5 h-5 bg-amber-200 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-[10px] font-bold text-amber-800">{number}</span>
            </div>
            <p className="text-xs text-gray-700 leading-relaxed">{children}</p>
        </div>
    );
}
