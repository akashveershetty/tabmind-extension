import React, { useState, useEffect } from 'react';
import { Pin, X } from 'lucide-react';
import analytics from '../services/analyticsService';

export default function PinNudgeBanner() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            chrome.storage.local.get(['pin_banner_dismissed'], (res) => {
                if (!res.pin_banner_dismissed) {
                    setVisible(true);
                    analytics.track('pin_nudge_shown');
                }
            });
        }
    }, []);

    const handleDismiss = () => {
        setVisible(false);
        analytics.track('pin_nudge_dismissed');
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            chrome.storage.local.set({ pin_banner_dismissed: true });
        }
    };

    if (!visible) return null;

    return (
        <div className="mx-4 mb-3 p-3 bg-gradient-to-r from-indigo-900/80 to-purple-900/80 border border-indigo-500/40 rounded-xl text-white shadow-md relative overflow-hidden transition-all">
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300 flex-shrink-0 mt-0.5">
                        <Pin className="w-4 h-4 text-indigo-300" />
                    </div>
                    <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1">
                            📌 Pin Wren AI for Quick Access
                        </h4>
                        <p className="text-[11px] text-indigo-200/90 leading-snug mt-0.5">
                            Click Chrome's puzzle icon <span className="font-bold text-white">🧩</span> top-right, then click <span className="font-bold text-white">📌 Pin</span> next to Wren AI.
                        </p>
                    </div>
                </div>
                <button
                    onClick={handleDismiss}
                    className="p-1 text-indigo-300/60 hover:text-white rounded-lg hover:bg-white/10 transition-colors flex-shrink-0"
                    title="Dismiss"
                >
                    <X className="w-3.5 h-3.5" />
                </button>
            </div>
        </div>
    );
}
