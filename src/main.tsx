import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';
import './observatory.css';
import { startAppUpdateChecks } from './services/app-updates';

const stopUpdateChecks = startAppUpdateChecks();
if (import.meta.hot) import.meta.hot.dispose(stopUpdateChecks);

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><App /></React.StrictMode>,
);
