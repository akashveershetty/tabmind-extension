import React, { useState, useEffect, useRef } from 'react';
import { Settings, Trash2, Brain, BookOpen, Cpu, Key, Layers, ToggleLeft, ToggleRight, X, Shield, Sparkles } from 'lucide-react';
import analytics from '../services/analyticsService';
import localLLMService from '../services/localLLMService';
import continuousLearning from '../services/continuousLearning';

export default function SettingsMenu({ onClearData, onClose }) {
    const [isOpen, setIsOpen] = useState(true);
    const menuRef = useRef(null);

    const [localAIReady, setLocalAIReady] = useState(false);
    const [customInstructions, setCustomInstructions] = useState('');
    const [instructionsSaved, setInstructionsSaved] = useState(false);
    const [learningStats, setLearningStats] = useState(null);
    const [clearingLearning, setClearingLearning] = useState(false);

    // API Keys & Provider settings
    const [aiProvider, setAiProvider] = useState('auto');
    const [openaiKey, setOpenaiKey] = useState('');
    const [anthropicKey, setAnthropicKey] = useState('');
    const [geminiKey, setGeminiKey] = useState('');
    const [autoCloseTabs, setAutoCloseTabs] = useState(false);
    const [keysSaved, setKeysSaved] = useState(false);

    useEffect(() => {
        setLocalAIReady(localLLMService.isReady);
        continuousLearning.getCustomInstructions().then(setCustomInstructions);
        continuousLearning.getStats().then(setLearningStats);

        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            chrome.storage.local.get([
                'ai_provider',
                'openai_api_key',
                'anthropic_api_key',
                'gemini_api_key',
                'auto_close_grouped_tabs'
            ], (res) => {
                if (res.ai_provider) setAiProvider(res.ai_provider);
                if (res.openai_api_key) setOpenaiKey(res.openai_api_key);
                if (res.anthropic_api_key) setAnthropicKey(res.anthropic_api_key);
                if (res.gemini_api_key) setGeminiKey(res.gemini_api_key);
                if (res.auto_close_grouped_tabs !== undefined) setAutoCloseTabs(res.auto_close_grouped_tabs);
            });
        }
    }, []);

    const handleSaveApiKeys = () => {
        if (typeof chrome !== 'undefined' && chrome.storage?.local) {
            chrome.storage.local.set({
                ai_provider: aiProvider,
                openai_api_key: openaiKey.trim(),
                anthropic_api_key: anthropicKey.trim(),
                gemini_api_key: geminiKey.trim(),
                auto_close_grouped_tabs: autoCloseTabs
            }, () => {
                setKeysSaved(true);
                setTimeout(() => setKeysSaved(false), 2000);
            });
        }
    };

    const handleClearClick = () => {
        if (window.confirm('Clear all saved projects and tab data? This cannot be undone.')) {
            onClearData?.();
            onClose?.();
        }
    };

    return (
        <div className="w-full bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans">
            {/* Header */}
            <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/90">
                <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-slate-400" />
                    <h4 className="text-xs font-bold text-slate-200 tracking-wider uppercase">SETTINGS</h4>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-semibold">v1.1</span>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
                {/* ── AI ENGINE / PROVIDER SELECTOR ────────────────────────── */}
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <Brain className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-bold text-slate-100">AI Engine Mode</span>
                        </div>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${localAIReady ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' : 'bg-slate-700 text-slate-400'}`}>
                            {localAIReady ? '🟢 WebGPU Ready' : '⚪ Standby'}
                        </span>
                    </div>
                    <select
                        value={aiProvider}
                        onChange={(e) => {
                            const val = e.target.value;
                            setAiProvider(val);
                            if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                                chrome.storage.local.set({ ai_provider: val });
                            }
                        }}
                        className="w-full text-xs p-2 border border-slate-700 rounded-xl bg-slate-900 text-slate-100 font-medium outline-none focus:border-indigo-500"
                    >
                        <option value="auto">Auto (WebGPU with API Fallback)</option>
                        <option value="local">On-Device WebGPU Only (Gemma 2B)</option>
                        <option value="openai">OpenAI (GPT-4o-mini)</option>
                        <option value="claude">Anthropic (Claude 3.5 Haiku)</option>
                        <option value="gemini">Google Gemini (Gemini 2.0 Flash)</option>
                    </select>
                </div>

                {/* ── CLOUD API KEYS DRAWER ────────────────────────────────── */}
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 space-y-2.5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-slate-100">
                            <Key className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Private API Keys</span>
                        </div>
                        {keysSaved && <span className="text-[10px] text-cyan-400 font-mono font-bold">Saved!</span>}
                    </div>

                    <div className="space-y-2">
                        <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-0.5">OpenAI Key</label>
                            <input
                                type="password"
                                value={openaiKey}
                                onChange={(e) => setOpenaiKey(e.target.value)}
                                placeholder="sk-..."
                                className="w-full text-xs p-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-0.5">Anthropic Claude Key</label>
                            <input
                                type="password"
                                value={anthropicKey}
                                onChange={(e) => setAnthropicKey(e.target.value)}
                                placeholder="sk-ant-..."
                                className="w-full text-xs p-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-mono text-slate-400 block mb-0.5">Google Gemini Key</label>
                            <input
                                type="password"
                                value={geminiKey}
                                onChange={(e) => setGeminiKey(e.target.value)}
                                placeholder="AIzaSy..."
                                className="w-full text-xs p-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                    </div>

                    <button
                        onClick={handleSaveApiKeys}
                        className="mt-1 w-full py-2 text-xs font-semibold bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-xl shadow-md active:scale-95 transition-all"
                    >
                        Save API Keys & Preferences
                    </button>
                </div>

                {/* ── AUTO-CLOSE TABS TOGGLE ─────────────────────────────── */}
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-slate-400" />
                        <span className="text-xs text-slate-200 font-medium">Auto-Close Original Tabs</span>
                    </div>
                    <button
                        onClick={() => {
                            const nextVal = !autoCloseTabs;
                            setAutoCloseTabs(nextVal);
                            if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                                chrome.storage.local.set({ auto_close_grouped_tabs: nextVal });
                            }
                        }}
                        className="text-indigo-400 hover:text-indigo-300"
                    >
                        {autoCloseTabs ? (
                            <ToggleRight className="w-6 h-6 text-indigo-400" />
                        ) : (
                            <ToggleLeft className="w-6 h-6 text-slate-600" />
                        )}
                    </button>
                </div>

                {/* Custom Instructions */}
                <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700/60 space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-cyan-400" />
                            <span className="text-xs font-bold text-slate-100">Custom System Instructions</span>
                        </div>
                        {instructionsSaved && (
                            <span className="text-[10px] text-cyan-400 font-mono">✓ Saved</span>
                        )}
                    </div>
                    <textarea
                        value={customInstructions}
                        onChange={e => { setCustomInstructions(e.target.value); setInstructionsSaved(false); }}
                        rows={2}
                        className="w-full text-xs p-2 bg-slate-900 border border-slate-700 rounded-xl text-slate-100 outline-none focus:border-cyan-500 resize-none font-mono"
                        placeholder={`e.g. "Group Jira tickets as Work. Put YouTube under Learning."`}
                    />
                    <button
                        onClick={async () => {
                            await continuousLearning.saveCustomInstructions(customInstructions);
                            setInstructionsSaved(true);
                            analytics.track('save_custom_instructions');
                            setTimeout(() => setInstructionsSaved(false), 2000);
                        }}
                        className="w-full py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-cyan-500/30 rounded-xl transition-all"
                    >
                        Save Instructions
                    </button>
                </div>

                {/* Clear All Data */}
                <button
                    onClick={handleClearClick}
                    className="w-full p-2.5 text-xs text-red-400 hover:text-red-300 hover:bg-red-950/30 border border-red-900/50 rounded-xl flex items-center justify-center gap-1.5 transition-colors font-medium"
                >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Clear All Extension Data</span>
                </button>
            </div>

            <div className="px-3 py-2 text-[10px] text-center text-slate-500 border-t border-slate-800 font-mono">
                Wren AI · Intent Tab Engine
            </div>
        </div>
    );
}
