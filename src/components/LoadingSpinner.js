import React from 'react';
import { Brain } from 'lucide-react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  return (
    <div className="flex flex-col items-center justify-center space-y-4">
      <div className="relative">
        <div className="loading-spinner"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <Brain className="w-4 h-4 text-blue-500" />
        </div>
      </div>
      <p className="text-sm text-gray-600">{message}</p>
    </div>
  );
};

export default LoadingSpinner;
