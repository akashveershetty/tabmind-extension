import React from 'react';
import { createRoot } from 'react-dom/client';
import DemoApp from './components/DemoApp';
import './styles/main.css';

// --- MOCK CHROME API ---
// This prevents the app from crashing when components try to call chrome.*
window.chrome = {
    runtime: {
        getManifest: () => ({ version: '1.0.0' }),
        getURL: (path) => path,
        onMessage: { addListener: () => { }, removeListener: () => { } },
        sendMessage: (msg, cb) => {
            console.log("Mock sendMessage:", msg);
            if (cb) cb({ success: true });
            return Promise.resolve({ success: true });
        }
    },
    tabs: {
        query: () => Promise.resolve([]),
        create: (props) => {
            console.log("Mock Open Tab:", props.url);
            window.open(props.url, '_blank');
        },
        onUpdated: { addListener: () => { }, removeListener: () => { } },
        onRemoved: { addListener: () => { }, removeListener: () => { } },
        onActivated: { addListener: () => { }, removeListener: () => { } },
    },
    storage: {
        local: {
            get: (keys, cb) => {
                const res = { settings: { useDemoData: true } };
                if (cb) cb(res);
                return Promise.resolve(res);
            },
            set: (items, cb) => {
                console.log("Mock Storage Set:", items);
                if (cb) cb();
                return Promise.resolve();
            }
        },
        sync: {
            get: (keys, cb) => {
                if (cb) cb({});
                return Promise.resolve({});
            },
        }
    }
};

const root = createRoot(document.getElementById('root'));
root.render(<DemoApp />);
