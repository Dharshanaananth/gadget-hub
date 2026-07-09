import React from 'react';
import ReactDOM from 'react-dom/client';
import ExploreHero from './components/ExploreHero';
import './index.css';

const mount = document.getElementById('explore-hero-root');

if (mount) {
  ReactDOM.createRoot(mount).render(
    <React.StrictMode>
      <ExploreHero />
    </React.StrictMode>
  );
}
