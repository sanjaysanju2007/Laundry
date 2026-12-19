import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './styles/rinsely.css';
import './styles/desktop.css';
import App from './App.tsx';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
