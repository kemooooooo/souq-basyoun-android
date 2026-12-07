import React from 'react';
import { createRoot } from 'react-dom/client';
import { FileRouter } from './instinct';
import { App } from './App';
import { guardLiveOrigin } from './config';
import './style.css';
import './standalone.css';

const bouncedToLive = guardLiveOrigin();

if (!bouncedToLive && 'serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js').catch(() => {
            /* the host may refuse a service worker here; the app still runs */
        });
    });
}

if (!bouncedToLive) createRoot(document.getElementById('root')!).render(<FileRouter><App /></FileRouter>);
