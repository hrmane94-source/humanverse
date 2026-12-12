import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { CityApp } from './CityApp';
import './styles/city.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CityApp />
  </StrictMode>,
);
