import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { loadData, saveData } from './lib/storage';
import { demoProjects } from './data/demoData';

// Initialize with demo data if no data exists
const STORAGE_KEY = 'tabmind-projects';
const existingData = loadData(STORAGE_KEY, null);

if (!existingData || existingData.length === 0) {
  saveData(STORAGE_KEY, demoProjects);
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);



