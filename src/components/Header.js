import React from 'react';
import { Brain, Rocket } from 'lucide-react';

const Header = ({
  onAnalyzeTabs,
  localAIReady = false,
  localAILoading = false,
  onEnableLocalAI
}) => {
  return (
    <div className="bg-white border-b border-gray-200 px-5 py-4 sticky top-0 z-10">
      <div className="flex items-center justify-between">
        {/* Logo and Title */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-8 h-8">
            <img src="icons/icon48.png" alt="Logo" className="w-8 h-8 object-contain" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-none">TabMind</h1>
            <p className="text-[10px] text-purple-500 font-semibold tracking-wide">LOCAL AI EDITION</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center space-x-2">

          {/* Local AI Toggle */}
          <button
            onClick={onEnableLocalAI}
            title={
              localAILoading ? 'Local AI warming up from cache…' :
                localAIReady ? 'Local AI active — running on your device' :
                  'Enable Local AI (on-device, private)'
            }
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border ${localAIReady
                ? 'bg-purple-50 border-purple-200 text-purple-700 hover:bg-purple-100'
                : localAILoading
                  ? 'bg-amber-50 border-amber-200 text-amber-700'
                  : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-gray-100 hover:text-gray-700'
              }`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${localAIReady ? 'bg-green-500' :
                localAILoading ? 'bg-amber-400 animate-pulse' :
                  'bg-gray-300'
              }`} />
            <Brain className="w-3.5 h-3.5" />
            <span className="hide-narrow">
              {localAIReady ? 'Local AI' : localAILoading ? 'Warming up…' : 'Enable Local AI'}
            </span>
          </button>

          {/* Re-analyze */}
          <button
            onClick={onAnalyzeTabs}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg active:scale-95 font-medium whitespace-nowrap"
            title="Re-analyze Tabs"
          >
            <Rocket className="w-4 h-4 text-white" />
            <span className="hide-narrow text-sm text-shadow-sm">Re-analyze Tabs</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Header;

