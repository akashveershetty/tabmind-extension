import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './components/App';
import './styles/main.css';
import { initAnalytics } from './utils/analytics';

// Initialize Analytics
initAnalytics();

// Initialize the React app
const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);

