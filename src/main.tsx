import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './ui/App';
import './ui/styles.css';
import './ui/marketing.css';
import './ui/seasonal.css';
import SeasonalTheme from './ui/SeasonalTheme';
createRoot(document.getElementById('root')!).render(<React.StrictMode><SeasonalTheme><App/></SeasonalTheme></React.StrictMode>);
