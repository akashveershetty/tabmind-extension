import React, { useState, useEffect, useRef } from 'react';
import { Settings, X, Trash2, Database, Download, Upload, AlertTriangle, Save, RotateCcw, Key, CheckCircle, XCircle, Loader, Code, Brain, Cpu, BookOpen } from 'lucide-react';
import analytics from '../services/analyticsService';
import localLLMService from '../services/localLLMService';
import continuousLearning from '../services/continuousLearning';

export default function SettingsMenu({ onClearData }) {
    const [isOpen, setIsOpen] = useState(false);
    // ...

    const menuRef = useRef(null);

    // State
    const [showDevTools, setShowDevTools] = useState(false);
    const [remoteConfigUrl, setRemoteConfigUrl] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [apiKeyStatus, setApiKeyStatus] = useState('unknown');
    const [openaiKey, setOpenaiKey] = useState('');
    const [openaiKeyStatus, setOpenaiKeyStatus] = useState('unknown');

    const [selectedModel, setSelectedModel] = useState('gemini-2.0-flash');
    const [selectedOpenaiModel, setSelectedOpenaiModel] = useState('gpt-4o-mini');

    // Local AI state
    const [localAIReady, setLocalAIReady] = useState(false);
    const [customInstructions, setCustomInstructions] = useState('');
    const [instructionsSaved, setInstructionsSaved] = useState(false);
    const [learningStats, setLearningStats] = useState(null);
    const [clearingLearning, setClearingLearning] = useState(false);

    // Load settings when menu opens
    useEffect(() => {
        if (isOpen) {
            if (typeof chrome !== 'undefined' && chrome.storage) {
                chrome.storage.local.get([
                    'showDevTools',
                    'remote_config_url',
                    'gemini_api_key',
                    'gemini_model',
                    'openai_api_key',
                    'openai_model'
                ], (result) => {
                    setShowDevTools(result.showDevTools || false);
                    setRemoteConfigUrl(result.remote_config_url || '');
                    setApiKey(result.gemini_api_key || '');
                    setSelectedModel(result.gemini_model || 'gemini-2.0-flash');
                    setOpenaiKey(result.openai_api_key || '');
                    setSelectedOpenaiModel(result.openai_model || 'gpt-4o-multi');

                    if (result.gemini_api_key) setApiKeyStatus('saved');
                    if (result.openai_api_key) setOpenaiKeyStatus('saved');
                });
            }

            // Load Local AI state
            setLocalAIReady(localLLMService.isReady);
            continuousLearning.getCustomInstructions().then(setCustomInstructions);
            continuousLearning.getStats().then(setLearningStats);
        }
    }, [isOpen]);

    const handleToggleDevMode = () => {
        const newVal = !showDevTools;
        setShowDevTools(newVal);
        analytics.track('toggle_dev_mode', { enabled: newVal });
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ showDevTools: newVal });
        }
    };

    const handleUrlChange = (e) => {
        const url = e.target.value;
        setRemoteConfigUrl(url);
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ remote_config_url: url, prompt_config_cache: null });
        }
    };

    const handleApiKeyChange = (e) => {
        const key = e.target.value;
        setApiKey(key);
        setApiKeyStatus('unknown');
    };

    const handleSaveApiKey = async () => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ gemini_api_key: apiKey.trim() });
        }

        if (!apiKey.trim()) {
            setApiKeyStatus('unknown');
            return;
        }

        setApiKeyStatus('testing');
        try {
            const response = await fetch(
                `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey.trim()}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [{ parts: [{ text: 'Reply with: ok' }] }],
                        generationConfig: { maxOutputTokens: 10 }
                    })
                }
            );
            const isValid = response.ok;
            setApiKeyStatus(isValid ? 'valid' : 'invalid');
            analytics.track('save_api_key', { provider: 'gemini', status: isValid ? 'valid' : 'invalid' });
        } catch (e) {
            setApiKeyStatus('invalid');
            analytics.track('save_api_key', { provider: 'gemini', status: 'error' });
        }
    };

    const handleClearApiKey = () => {
        setApiKey('');
        setApiKeyStatus('unknown');
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.remove('gemini_api_key');
        }
    };

    const handleModelChange = async (e) => {
        const model = e.target.value;
        setSelectedModel(model);
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ gemini_model: model });
        }
        // Clear AI categorization cache since results from a different model are stale
        try {
            const CacheService = (await import('../services/cacheService')).default;
            const cache = new CacheService();
            await cache.clearAll();
            console.log('[Settings] Cleared AI cache after model change');
        } catch (e) {
            console.warn('[Settings] Failed to clear cache:', e);
        }
    };

    const handleOpenaiKeyChange = (e) => {
        setOpenaiKey(e.target.value);
        setOpenaiKeyStatus('unknown');
    };

    const handleSaveOpenaiKey = async () => {
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ openai_api_key: openaiKey.trim() });
        }

        if (!openaiKey.trim()) {
            setOpenaiKeyStatus('unknown');
            return;
        }

        setOpenaiKeyStatus('testing');
        try {
            const response = await fetch('https://api.openai.com/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${openaiKey.trim()}`
                },
                body: JSON.stringify({
                    model: 'gpt-4o-mini',
                    messages: [{ role: 'user', content: 'Say ok' }],
                    max_tokens: 5
                })
            });
            const isValid = response.ok;
            setOpenaiKeyStatus(isValid ? 'valid' : 'invalid');
            analytics.track('save_api_key', { provider: 'openai', status: isValid ? 'valid' : 'invalid' });
        } catch (e) {
            setOpenaiKeyStatus('invalid');
            analytics.track('save_api_key', { provider: 'openai', status: 'error' });
        }
    };

    const handleClearOpenaiKey = () => {
        setOpenaiKey('');
        setOpenaiKeyStatus('unknown');
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.remove('openai_api_key');
        }
    };

    const handleOpenaiModelChange = (e) => {
        const model = e.target.value;
        setSelectedOpenaiModel(model);
        if (typeof chrome !== 'undefined' && chrome.storage) {
            chrome.storage.local.set({ openai_model: model });
        }
    };

    // Close on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const handleClearClick = () => {
        if (window.confirm('Are you sure you want to clear all data? This cannot be undone.')) {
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
                <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-50 overflow-y-auto max-h-[80vh]" style={{ animation: 'fadeIn 0.1s ease-out' }}>
                    <div className="px-3 py-2 border-b border-gray-100 mb-1">
                        <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Settings</h4>
                    </div>

                    {/* AI Status Pill */}
                    <div className="px-4 py-2 flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-xs text-gray-600">
                            {openaiKey || apiKey ? 'Using your API key' : 'AI powered by Gemini'}
                        </span>
                    </div>

                    {/* Gemini Configuration */}
                    <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Backup: Google Gemini</span>
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Key className="w-4 h-4 text-gray-400" />
                            <span className="text-xs font-medium text-gray-600">Gemini API Key</span>
                            <span className="text-[10px] text-gray-400 ml-auto">Optional</span>
                        </div>

                        {apiKey ? (
                            <div className="flex items-center gap-1.5">
                                <div className="flex-1 text-xs p-2 bg-gray-50 border border-gray-200 rounded text-gray-500 font-mono truncate">
                                    {apiKey.slice(0, 8)}•••{apiKey.slice(-4)}
                                </div>
                                {apiKeyStatus === 'valid' && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />}
                                {apiKeyStatus === 'invalid' && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                                {apiKeyStatus === 'testing' && <Loader className="w-4 h-4 text-blue-500 animate-spin flex-shrink-0" />}
                                <button
                                    onClick={handleClearApiKey}
                                    className="text-[10px] text-red-500 hover:text-red-700 px-1.5 py-1 flex-shrink-0"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-1.5">
                                <input
                                    type="password"
                                    value={apiKey}
                                    onChange={handleApiKeyChange}
                                    className="flex-1 text-xs p-2 border border-gray-200 rounded bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                                    placeholder="Paste your Gemini API key"
                                />
                                <button
                                    onClick={handleSaveApiKey}
                                    disabled={!apiKey.trim()}
                                    className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    Save
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Settings className="w-4 h-4 text-gray-400" />
                            <span className="text-xs font-medium text-gray-600">Gemini Model</span>
                        </div>
                        <select
                            value={selectedModel}
                            onChange={handleModelChange}
                            className="w-full text-xs p-2 border border-gray-200 rounded bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                        >
                            <option value="gemini-2.0-flash">Gemini 2.0 Flash (Recommended)</option>
                            <option value="gemini-1.5-flash">Gemini 1.5 Flash (Legacy)</option>
                        </select>
                    </div>

                    {/* OpenAI Configuration */}
                    <div className="px-4 py-2 bg-gray-50 border-t border-gray-100">
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Primary: OpenAI</span>
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Key className="w-4 h-4 text-gray-400" />
                            <span className="text-xs font-medium text-gray-600">OpenAI API Key</span>
                            <span className="text-[10px] text-gray-400 ml-auto">Optional</span>
                        </div>

                        {openaiKey ? (
                            <div className="flex items-center gap-1.5">
                                <div className="flex-1 text-xs p-2 bg-gray-50 border border-gray-200 rounded text-gray-500 font-mono truncate">
                                    {openaiKey.slice(0, 8)}•••{openaiKey.slice(-4)}
                                </div>
                                {openaiKeyStatus === 'valid' && <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />}
                                {openaiKeyStatus === 'invalid' && <XCircle className="w-4 h-4 text-red-500 flex-shrink-0" />}
                                {openaiKeyStatus === 'testing' && <Loader className="w-4 h-4 text-blue-500 animate-spin flex-shrink-0" />}
                                <button
                                    onClick={handleClearOpenaiKey}
                                    className="text-[10px] text-red-500 hover:text-red-700 px-1.5 py-1 flex-shrink-0"
                                >
                                    Remove
                                </button>
                            </div>
                        ) : (
                            <div className="flex gap-1.5">
                                <input
                                    type="password"
                                    value={openaiKey}
                                    onChange={handleOpenaiKeyChange}
                                    className="flex-1 text-xs p-2 border border-gray-200 rounded bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                                    placeholder="Paste your OpenAI API key"
                                />
                                <button
                                    onClick={handleSaveOpenaiKey}
                                    disabled={!openaiKey.trim()}
                                    className="px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                                >
                                    Save
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="px-4 py-3 border-t border-gray-100">
                        <div className="flex items-center gap-2 mb-2">
                            <Settings className="w-4 h-4 text-gray-400" />
                            <span className="text-xs font-medium text-gray-600">OpenAI Model</span>
                        </div>
                        <select
                            value={selectedOpenaiModel}
                            onChange={handleOpenaiModelChange}
                            className="w-full text-xs p-2 border border-gray-200 rounded bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                        >
                            <option value="gpt-4o-mini">GPT-4o Mini (Fast)</option>
                            <option value="gpt-4o">GPT-4o (High Quality)</option>
                            <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Legacy)</option>
                        </select>
                    </div>

                    {/* ── LOCAL AI SECTION ───────────────────────────── */}
                    <div className="px-4 py-2 bg-gradient-to-r from-purple-50 to-indigo-50 border-t border-purple-100">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold text-purple-500 uppercase tracking-widest">🧠 Local AI (On-Device)</span>
                            <span className={`ml-auto text-[10px] font-semibold px-2 py-0.5 rounded-full ${localAIReady
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-gray-100 text-gray-500'
                                }`}>
                                {localAIReady ? '● Ready' : '○ Not loaded'}
                            </span>
                        </div>
                    </div>

                    {!localAIReady && (
                        <div className="px-4 py-2">
                            <p className="text-[11px] text-gray-500 leading-relaxed">
                                Local AI runs Gemma 2B entirely on your device — no API key, no limits, 100% private.
                                Enable it by clicking <strong>"Enable Local AI"</strong> in the main panel.
                            </p>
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
                            placeholder={`e.g. "Always group my Jira tickets as Work.\nPut YouTube tutorials under Learning.\nGroup all news sites together."`}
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
                    {learningStats && (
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
                                    if (!window.confirm('Reset all local AI learning data? Your custom instructions will also be cleared.')) return;
                                    setClearingLearning(true);
                                    await continuousLearning.clearAll();
                                    setCustomInstructions('');
                                    setLearningStats({ correctionsCount: 0, feedbackCount: 0, hasCustomInstructions: false });
                                    analytics.track('reset_learning_data');
                                    setClearingLearning(false);
                                }}
                                disabled={clearingLearning}
                                className="mt-2 w-full text-[11px] text-red-500 hover:text-red-700 hover:bg-red-50 rounded py-1 transition-colors disabled:opacity-40"
                            >
                                {clearingLearning ? 'Clearing...' : 'Reset Learning Data'}
                            </button>
                        </div>
                    )}

                    <div className="border-t border-gray-100 my-1" />

                    {/* Clear Data */}
                    <button
                        onClick={handleClearClick}
                        className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        <span>Clear All Data</span>
                    </button>

                    <div className="border-t border-gray-100 my-1" />

                    {/* Developer Mode Toggle */}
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

                    {showDevTools && (
                        <div className="px-4 py-3 bg-gray-50 border-t border-gray-100 space-y-3">
                            <div>
                                <h5 className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider mb-1.5">AI Status</h5>
                                <div className="text-xs font-mono space-y-1">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Cloud API</span>
                                        <span className="text-green-600 font-semibold">✓ Active</span>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-[10px] font-semibold text-gray-500 uppercase tracking-wider block mb-1">
                                    Remote Prompt URL
                                </label>
                                <input
                                    type="text"
                                    value={remoteConfigUrl}
                                    onChange={handleUrlChange}
                                    className="w-full text-xs p-2 border border-gray-200 rounded bg-white focus:ring-2 focus:ring-blue-200 focus:border-blue-400 outline-none"
                                    placeholder="https://your-config-url.json"
                                />
                            </div>
                        </div>
                    )}

                    <div className="px-3 py-1.5 text-[10px] text-center text-gray-400 border-t border-gray-100">
                        TabMind v2.0.0
                    </div>
                </div>
            )}
        </div>
    );
}
