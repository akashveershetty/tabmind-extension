import React, { useState, useEffect, useRef } from 'react';
import { Settings, Trash2, Code, Brain, BookOpen, Cpu } from 'lucide-react';
import analytics from '../services/analyticsService';
import localLLMService from '../services/localLLMService';
import continuousLearning from '../services/continuousLearning';

export default function SettingsMenu({ onClearData, onEnableLocalAI }) {
    const [isOpen, setIsOpen] = useState(false);
    const menuRef = useRef(null);

    const [showDevTools, setShowDevTools] = useState(false);
    const [localAIReady, setLocalAIReady] = useState(false);
    const [customInstructions, setCustomInstructions] = useState('');
    const [instructionsSaved, setInstructionsSaved] = useState(false);
    const [learningStats, setLearningStats] = useState(null);
    const [clearingLearning, setClearingLearning] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (typeof chrome !== 'undefined' && chrome.storage) {
                chrome.storage.local.get(['showDevTools'], (r) => {
                    setShowDevTools(r.showDevTools || false);
                });
            }
            setLocalAIReady(localLLMService.isReady);
            continuousLearning.getCustomInstructions().then(setCustomInstructions);
            continuousLearning.getStats().then(setLearningStats);
        }
    }, [isOpen]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setIsOpen(false);
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleToggleDevMode = () => {
        const newVal = !showDevTools;
        setShowDevTools(newVal);
        analytics.track('toggle_dev_mode', { enabled: newVal });
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ showDevTools: newVal });
        }
    };

    const handleClearClick = () => {
        if (window.confirm('Clear all saved projects and tab data? This cannot be undone.')) {
            onClearData();
            setIsOpen(false);
        }
    };

    return (
        <div className="relative" ref={menuRef}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`text-gray-500 hover:text-gray-700 p-2 rounded-lg transition-colors ${isOpen ? 'bg-gray-100 text-gray-900' : ''}`}
                title="Settings"
            >
                <Settings className="w-5 h-5" />
            </button>

            {isOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 overflow-y-auto max-h-[80vh]">
                    <div className="px-3 py-2 border-b border-gray-100 mb-1">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Settings</h4>
                    </div>

                    {/* ── LOCAL AI ──────────────────────────────────────── */}
                    <div className="px-4 py-2 bg-gradient-to-r from-purple-50 to-indigo-50 border-t border-purple-100">
                        <div className="flex items-center gap-2">
                            <Brain className="w-3.5 h-3.5 text-purple-500" />
                            <span className="text-[10px] font-bold text-purple-500 uppercase tracking-widest">Local AI (On-Device)</span>
                            <span className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full ${localAIReady ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
                                }`}>
                                {localAIReady ? '● Ready' : '○ Not loaded'}
                            </span>
                        </div>
                    </div>

                    {!localAIReady && (
                        <div className="px-4 py-3 border-t border-purple-50">
                            <p className="text-[11px] text-gray-500 leading-relaxed mb-2">
                                Gemma 2B runs 100% on your device — no API key, no limits, fully private.
                            </p>
                            <button
                                onClick={() => { setIsOpen(false); onEnableLocalAI?.(); }}
                                className="w-full px-3 py-1.5 text-xs font-medium bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
                            >
                                Enable Local AI
                            </button>
                        </div>
                    )}

                    {/* Custom Instructions */}
                    <div className="px-4 py-3 border-t border-purple-50">
                        <div className="flex items-center gap-2 mb-2">
                            <BookOpen className="w-4 h-4 text-purple-400" />
                            <span className="text-xs font-medium text-gray-600">Custom Instructions</span>
                            {instructionsSaved && (
                                <span className="ml-auto text-[10px] text-green-600 font-medium">✓ Saved</span>
                            )}
                        </div>
                        <textarea
                            value={customInstructions}
                            onChange={e => { setCustomInstructions(e.target.value); setInstructionsSaved(false); }}
                            rows={3}
                            className="w-full text-xs p-2 border border-gray-200 rounded bg-white focus:ring-2 focus:ring-purple-200 focus:border-purple-400 outline-none resize-none"
                            placeholder={`e.g. "Group Jira tickets as Work.\nPut YouTube under Learning."`}
                        />
                        <button
                            onClick={async () => {
                                await continuousLearning.saveCustomInstructions(customInstructions);
                                setInstructionsSaved(true);
                                analytics.track('save_custom_instructions');
                                setTimeout(() => setInstructionsSaved(false), 2000);
                            }}
                            className="mt-1.5 w-full px-3 py-1.5 text-xs font-medium bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
                        >
                            Save Instructions
                        </button>
                    </div>

                    {/* Learning Stats */}
                    {learningStats && (learningStats.correctionsCount > 0 || learningStats.feedbackCount > 0) && (
                        <div className="px-4 py-3 border-t border-purple-50">
                            <div className="flex items-center gap-2 mb-2">
                                <Cpu className="w-4 h-4 text-purple-400" />
                                <span className="text-xs font-medium text-gray-600">Learning Progress</span>
                            </div>
                            <div className="grid grid-cols-2 gap-2">
                                <div className="bg-purple-50 rounded-lg p-2 text-center">
                                    <div className="text-base font-bold text-purple-700">{learningStats.correctionsCount}</div>
                                    <div className="text-[10px] text-purple-500">Corrections</div>
                                </div>
                                <div className="bg-indigo-50 rounded-lg p-2 text-center">
                                    <div className="text-base font-bold text-indigo-700">{learningStats.feedbackCount}</div>
                                    <div className="text-[10px] text-indigo-500">Feedback</div>
                                </div>
                            </div>
                            <button
                                onClick={async () => {
                                    if (!window.confirm('Reset all learning data? Custom instructions will also be cleared.')) return;
                                    setClearingLearning(true);
                                    await continuousLearning.clearAll();
                                    setCustomInstructions('');
                                    setLearningStats({ correctionsCount: 0, feedbackCount: 0 });
                                    analytics.track('reset_learning_data');
                                    setClearingLearning(false);
                                }}
                                disabled={clearingLearning}
                                className="mt-2 w-full text-[11px] text-red-500 hover:text-red-700 hover:bg-red-50 rounded py-1 transition-colors disabled:opacity-40"
                            >
                                {clearingLearning ? 'Clearing…' : 'Reset Learning Data'}
                            </button>
                        </div>
                    )}

                    <div className="border-t border-gray-100 my-1" />

                    {/* Clear All Data */}
                    <button
                        onClick={handleClearClick}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        <span>Clear All Data</span>
                    </button>

                    <div className="border-t border-gray-100 my-1" />

                    {/* Developer Mode */}
                    <button
                        onClick={handleToggleDevMode}
                        className="w-full text-left px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 flex items-center justify-between transition-colors"
                    >
                        <div className="flex items-center gap-2">
                            <Code className="w-4 h-4" />
                            <span>Developer Mode</span>
                        </div>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${showDevTools ? 'bg-blue-600' : 'bg-gray-300'}`}>
                            <div className={`w-3 h-3 bg-white rounded-full absolute top-0.5 transition-all ${showDevTools ? 'left-4' : 'left-0.5'}`} />
                        </div>
                    </button>

                    <div className="px-3 py-1.5 text-[10px] text-center text-gray-400 border-t border-gray-100">
                        TabMind · Local AI Edition
                    </div>
                </div>
            )}
        </div>
    );
}
