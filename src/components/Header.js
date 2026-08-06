import React, { useState, useEffect } from 'react';
import { Rocket, Settings, Zap, Cloud, Sun, Moon, User } from 'lucide-react';
import { WrenMark } from './WrenMark';
import ProviderFactory from '../services/ai/providers/ProviderFactory';

const Header = ({ onAnalyzeTabs, onSettings, theme = 'dark', onToggleTheme, userEmail, onOpenAuthModal }) => {
  const [modelBadge, setModelBadge] = useState({ isLocal: true, name: 'Gemma 2B' });

  useEffect(() => {
    (async () => {
      try {
        const provider = await ProviderFactory.getActiveProvider();
        if (provider) {
          const isLocal = provider.name.toLowerCase().includes('webgpu') || provider.name.toLowerCase().includes('local');
          setModelBadge({
            isLocal,
            name: isLocal ? 'Gemma 2B' : provider.name.replace(/Provider|API|Cloud/g, '').trim() || 'Cloud AI'
          });
        }
      } catch (e) {}
    })();
  }, []);

  return (
    <div className="bg-[var(--bg-main)] border-b border-[var(--border-main)] px-3 py-2.5 sticky top-0 z-10 text-[var(--text-main)] shadow-sm transition-colors duration-200 select-none">
      <div className="flex items-center justify-between gap-1.5 w-full">
        {/* Brand & Model Badge */}
        <div className="flex items-center gap-1.5 min-w-0 flex-shrink-0">
          <WrenMark size={32} id="hdr-logo" className="flex-shrink-0" />
          <h1 className="text-sm font-bold tracking-tight leading-none text-[var(--text-main)] whitespace-nowrap">
            Wren AI
          </h1>
          <span
            className="text-[9px] font-mono px-1.5 py-0.5 rounded-full inline-flex items-center gap-1 font-medium whitespace-nowrap flex-shrink-0 leading-none"
            style={{
              background: modelBadge.isLocal ? 'rgba(6,182,212,0.14)' : 'rgba(99,102,241,0.14)',
              color: modelBadge.isLocal ? 'var(--accent-cyan)' : 'var(--accent-indigo)',
              border: `1px solid ${modelBadge.isLocal ? 'rgba(6,182,212,0.3)' : 'rgba(99,102,241,0.3)'}`
            }}
          >
            {modelBadge.isLocal ? <Zap className="w-2.5 h-2.5" /> : <Cloud className="w-2.5 h-2.5" />}
            <span>{modelBadge.name}</span>
          </span>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">

          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-all flex-shrink-0"
              title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
            </button>
          )}

          {onSettings && (
            <button
              onClick={onSettings}
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-surface-hover)] rounded-xl transition-all flex-shrink-0"
              title="Settings"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={onAnalyzeTabs}
            className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-lg text-xs font-semibold shadow-sm active:scale-95 transition-all whitespace-nowrap flex-shrink-0"
            title="Re-analyze Tabs"
          >
            <Rocket className="w-3 h-3" />
            <span>Re-analyze</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
