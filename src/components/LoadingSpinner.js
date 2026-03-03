import React from 'react';
import { Brain } from 'lucide-react';
import './AILoadingExperience.css';

const LoadingSpinner = ({ message = 'Thinking...' }) => {
  return (
    <div className="ai-loading-experience" style={{ maxWidth: '400px', padding: '24px', margin: 'auto' }}>
      <div className="loading-header" style={{ marginBottom: 0 }}>
        <div className="stage-icon">
          <Brain className="w-8 h-8 text-purple-500 animate-pulse" />
        </div>
        <div className="stage-info">
          <h3 className="stage-title">Just a sec...</h3>
          <p className="stage-message">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;

