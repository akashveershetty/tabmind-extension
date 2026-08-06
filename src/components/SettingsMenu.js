import React, { useState, useEffect } from 'react';
import { Settings, Trash2, Brain, BookOpen, Key, Layers, ToggleLeft, ToggleRight, X, Sun, Moon, User, CheckCircle, LogOut } from 'lucide-react';
import analytics from '../services/analyticsService';
import localLLMService from '../services/localLLMService';
import continuousLearning from '../services/continuousLearning';

export default function SettingsMenu({ onClearData, onClose, theme = 'dark', onToggleTheme, userEmail, isVerified, onOpenAuthModal, onSignOut }) {
    const [localAIReady, setLocalAIReady] = useState(false);
    const [customInstructions, setCustomInstructions] = useState('');
    const [instructionsSaved, setInstructionsSaved] = useState(false);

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
        analytics.track('save_api_keys', {
            ai_provider: aiProvider,
            has_openai: Boolean(openaiKey),
            has_anthropic: Boolean(anthropicKey),
            has_gemini: Boolean(geminiKey)
        });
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
            analytics.track('clear_all_data');
            onClearData?.();
            onClose?.();
        }
    };

    return (
        <div className="w-full bg-[var(--bg-main)] text-[var(--text-main)] rounded-2xl border border-[var(--border-main)] shadow-2xl overflow-hidden font-sans transition-colors duration-200">
            {/* Header */}
            <div className="px-4 py-3 border-b border-[var(--border-main)] flex items-center justify-between bg-[var(--bg-main)]">
                <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-[var(--text-muted)]" />
                    <h4 className="text-xs font-bold text-[var(--text-main)] tracking-wider uppercase">SETTINGS</h4>
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 font-semibold">v1.1</span>
                </div>
                {onClose && (
                    <button onClick={onClose} className="p-1 text-[var(--text-muted)] hover:text-[var(--text-main)] rounded-lg hover:bg-[var(--bg-surface-hover)] transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                )}
            </div>

            <div className="p-4 space-y-4 max-h-[80vh] overflow-y-auto">
                {/* ── USER ACCOUNT / SIGNED-IN PROFILE ────────────────────────── */}
                <div className="p-3 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <User className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-bold text-[var(--text-main)]">User Account</span>
                        </div>
                        {userEmail && isVerified ? (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-semibold flex items-center gap-1">
                                <CheckCircle className="w-2.5 h-2.5" /> Verified
                            </span>
                        ) : (
                            <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 font-semibold">
                                Unverified
                            </span>
                        )}
                    </div>

                    {userEmail ? (
                        <div className="pt-1 space-y-2">
                            <div className="p-2 bg-[var(--bg-card-quote)] rounded-lg border border-[var(--border-main)] text-xs font-mono text-[var(--text-main)] truncate">
                                {userEmail}
                            </div>
                            <div className="flex items-center justify-between text-xs">
                                <button
                                    onClick={() => { onClose?.(); onOpenAuthModal?.(); }}
                                    className="text-indigo-400 hover:text-indigo-300 font-medium text-xs text-left"
                                >
                                    Change Email / Re-verify
                                </button>
                                {onSignOut && (
                                    <button
                                        onClick={onSignOut}
                                        className="text-red-400 hover:text-red-300 font-medium text-xs flex items-center gap-1"
                                    >
                                        <LogOut className="w-3 h-3" /> Sign Out
                                    </button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div className="pt-1 space-y-2">
                            <p className="text-[11px] text-[var(--text-muted)]">
                                Sign up with your email and enter your magic code to activate tool access.
                            </p>
                            <button
                                onClick={() => { onClose?.(); onOpenAuthModal?.(); }}
                                className="w-full py-2 bg-gradient-to-r from-indigo-500 to-cyan-500 hover:from-indigo-600 hover:to-cyan-600 text-white rounded-xl text-xs font-semibold shadow-sm active:scale-95 transition-all"
                            >
                                Sign In / Register Account
                            </button>
                        </div>
                    )}
                </div>
                {/* ── THEME MODE SELECTOR ────────────────────────── */}
                <div className="p-3 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            {theme === 'dark' ? <Moon className="w-4 h-4 text-indigo-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
                            <span className="text-xs font-bold text-[var(--text-main)]">Extension Theme</span>
                        </div>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 capitalize font-medium">
                            {theme} Mode
                        </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                            onClick={() => theme !== 'dark' && onToggleTheme?.()}
                            className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                                theme === 'dark'
                                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                                    : 'bg-[var(--bg-card-quote)] text-[var(--text-muted)] border-[var(--border-main)] hover:text-[var(--text-main)]'
                            }`}
                        >
                            <Moon className="w-3.5 h-3.5" /> Dark Mode
                        </button>
                        <button
                            onClick={() => theme !== 'light' && onToggleTheme?.()}
                            className={`py-1.5 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                                theme === 'light'
                                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm'
                                    : 'bg-[var(--bg-card-quote)] text-[var(--text-muted)] border-[var(--border-main)] hover:text-[var(--text-main)]'
                            }`}
                        >
                            <Sun className="w-3.5 h-3.5" /> Light Mode
                        </button>
                    </div>
                </div>

                {/* ── AI ENGINE / PROVIDER SELECTOR ────────────────────────── */}
                <div className="p-3 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <Brain className="w-4 h-4 text-indigo-400" />
                            <span className="text-xs font-bold text-[var(--text-main)]">AI Engine Mode</span>
                        </div>
                        <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded ${localAIReady ? 'bg-cyan-500/15 text-cyan-400 border border-cyan-500/30' : 'bg-[var(--bg-card-quote)] text-[var(--text-muted)]'}`}>
                            {localAIReady ? '🟢 WebGPU Ready' : '⚪ Standby'}
                        </span>
                    </div>
                    <select
                        value={aiProvider}
                        onChange={(e) => {
                            const val = e.target.value;
                            setAiProvider(val);
                            analytics.track('select_ai_provider', { provider: val });
                            if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                                chrome.storage.local.set({ ai_provider: val });
                            }
                        }}
                        className="w-full text-xs p-2 border border-[var(--border-main)] rounded-xl bg-[var(--bg-card-quote)] text-[var(--text-main)] font-medium outline-none focus:border-indigo-500"
                    >
                        <option value="auto">Auto (WebGPU with API Fallback)</option>
                        <option value="local">On-Device WebGPU Only (Gemma 2B)</option>
                        <option value="openai">OpenAI (GPT-4o-mini)</option>
                        <option value="claude">Anthropic (Claude 3.5 Haiku)</option>
                        <option value="gemini">Google Gemini (Gemini 2.0 Flash)</option>
                    </select>
                </div>

                {/* ── CLOUD API KEYS DRAWER ────────────────────────────────── */}
                <div className="p-3 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] space-y-2.5">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--text-main)]">
                            <Key className="w-3.5 h-3.5 text-indigo-400" />
                            <span>Private API Keys</span>
                        </div>
                        {keysSaved && <span className="text-[10px] text-cyan-400 font-mono font-bold">Saved!</span>}
                    </div>

                    <div className="space-y-2">
                        <div>
                            <label className="text-[10px] font-mono text-[var(--text-muted)] block mb-0.5">OpenAI Key</label>
                            <input
                                type="password"
                                value={openaiKey}
                                onChange={(e) => setOpenaiKey(e.target.value)}
                                placeholder="sk-..."
                                className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] rounded-xl text-[var(--text-main)] outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-mono text-[var(--text-muted)] block mb-0.5">Anthropic Claude Key</label>
                            <input
                                type="password"
                                value={anthropicKey}
                                onChange={(e) => setAnthropicKey(e.target.value)}
                                placeholder="sk-ant-..."
                                className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] rounded-xl text-[var(--text-main)] outline-none focus:border-indigo-500 font-mono"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] font-mono text-[var(--text-muted)] block mb-0.5">Google Gemini Key</label>
                            <input
                                type="password"
                                value={geminiKey}
                                onChange={(e) => setGeminiKey(e.target.value)}
                                placeholder="AIzaSy..."
                                className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] rounded-xl text-[var(--text-main)] outline-none focus:border-indigo-500 font-mono"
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
                <div className="p-3 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Layers className="w-4 h-4 text-[var(--text-muted)]" />
                        <span className="text-xs text-[var(--text-main)] font-medium">Auto-Close Original Tabs</span>
                    </div>
                    <button
                        onClick={() => {
                            const nextVal = !autoCloseTabs;
                            setAutoCloseTabs(nextVal);
                            analytics.track('toggle_auto_close_tabs', { enabled: nextVal });
                            if (typeof chrome !== 'undefined' && chrome.storage?.local) {
                                chrome.storage.local.set({ auto_close_grouped_tabs: nextVal });
                            }
                        }}
                        className="text-indigo-500 hover:text-indigo-400"
                    >
                        {autoCloseTabs ? (
                            <ToggleRight className="w-6 h-6 text-indigo-500" />
                        ) : (
                            <ToggleLeft className="w-6 h-6 text-[var(--text-subtle)]" />
                        )}
                    </button>
                </div>

                {/* Custom Instructions */}
                <div className="p-3 bg-[var(--bg-surface)] rounded-xl border border-[var(--border-main)] space-y-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                            <BookOpen className="w-4 h-4 text-cyan-400" />
                            <span className="text-xs font-bold text-[var(--text-main)]">Custom System Instructions</span>
                        </div>
                        {instructionsSaved && (
                            <span className="text-[10px] text-cyan-400 font-mono">✓ Saved</span>
                        )}
                    </div>
                    <textarea
                        value={customInstructions}
                        onChange={e => { setCustomInstructions(e.target.value); setInstructionsSaved(false); }}
                        rows={2}
                        className="w-full text-xs p-2 bg-[var(--bg-card-quote)] border border-[var(--border-main)] rounded-xl text-[var(--text-main)] outline-none focus:border-cyan-500 resize-none font-mono"
                        placeholder={`e.g. "Group Jira tickets as Work. Put YouTube under Learning."`}
                    />
                    <button
                        onClick={async () => {
                            await continuousLearning.saveCustomInstructions(customInstructions);
                            setInstructionsSaved(true);
                            analytics.track('save_custom_instructions', { char_length: customInstructions.length });
                            setTimeout(() => setInstructionsSaved(false), 2000);
                        }}
                        className="w-full py-1.5 text-xs font-medium bg-[var(--bg-card-quote)] hover:bg-[var(--bg-surface-hover)] text-cyan-400 border border-cyan-500/30 rounded-xl transition-all"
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

            <div className="px-3 py-2 text-[10px] text-center text-[var(--text-subtle)] border-t border-[var(--border-main)] font-mono">
                Wren AI · Intent Tab Engine
            </div>
        </div>
    );
}
