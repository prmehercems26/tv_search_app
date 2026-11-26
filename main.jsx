import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './tv_search_app_final.tsx';
import './styles.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
