import React, { useState, useEffect } from 'react';
import { Rocket, Settings, Zap, Cloud } from 'lucide-react';
import { WrenMark } from './WrenMark';
import ProviderFactory from '../services/ai/providers/ProviderFactory';

const Header = ({ onAnalyzeTabs, onSettings }) => {
  const [modelBadge, setModelBadge] = useState({ isLocal: true, name: 'Gemma 2 2B' });

  useEffect(() => {
    (async () => {
      try {
        const provider = await ProviderFactory.getActiveProvider();
        if (provider) {
          const isLocal = provider.name.toLowerCase().includes('webgpu') || provider.name.toLowerCase().includes('local');
          setModelBadge({
            isLocal,
            name: isLocal ? 'Gemma 2 2B' : provider.name.replace(/Provider|API|Cloud/g, '').trim() || 'Cloud AI'
          });
        }
      } catch (e) {}
    })();
  }, []);

  return (
    <div className="bg-slate-900 border-b border-slate-800 px-4 py-3 sticky top-0 z-10 text-slate-100 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        {/* Brand & Model Badge */}
        <div className="flex items-center gap-2 min-w-0">
          <WrenMark size={22} id="hdr-logo" />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="text-sm font-bold text-slate-100 tracking-tight leading-none">Wren AI</h1>
              <span className="text-[9px] font-mono px-1.5 py-0.5 rounded flex items-center gap-1 font-medium"
                style={{
                  background: modelBadge.isLocal ? 'rgba(6,182,212,0.12)' : 'rgba(99,102,241,0.12)',
                  color: modelBadge.isLocal ? '#06B6D4' : '#6366F1',
                  border: `1px solid ${modelBadge.isLocal ? 'rgba(6,182,212,0.25)' : 'rgba(99,102,241,0.25)'}`
                }}>
                {modelBadge.isLocal ? <Zap className="w-2.5 h-2.5" /> : <Cloud className="w-2.5 h-2.5" />}
                {modelBadge.name}
              </span>
            </div>
            <span className="text-[9px] font-bold text-cyan-400 uppercase tracking-widest mt-0.5">INTENT ENGINE</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {onSettings && (
            <button
              onClick={onSettings}
              className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-all"
              title="Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          )}

          <button
            onClick={onAnalyzeTabs}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-indigo-500 to-indigo-600 hover:from-indigo-600 hover:to-indigo-700 text-white rounded-lg text-xs font-semibold shadow-md active:scale-95 transition-all whitespace-nowrap"
            title="Re-analyze Tabs"
          >
            <Rocket className="w-3.5 h-3.5" />
            <span>Re-analyze</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;
