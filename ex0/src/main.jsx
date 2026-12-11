import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App.jsx';

const container = document.getElementById('root');
if (!container) throw new Error('Application root #root is missing.');
createRoot(container).render(<StrictMode><App /></StrictMode>);
