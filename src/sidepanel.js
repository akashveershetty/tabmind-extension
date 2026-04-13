import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './components/App';
import './styles/main.css';
import { initAnalytics, trackEvent } from './utils/analytics';

// Initialize Analytics
initAnalytics();
trackEvent('panel_opened');

const container = document.getElementById('root');
const root = createRoot(container);
root.render(<App mode="sidepanel" />);
