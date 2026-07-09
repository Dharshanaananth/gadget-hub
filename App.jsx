import { Routes, Route } from 'react-router-dom';
import ExploreHero from './components/ExploreHero';
import CategoriesRedirect from './components/CategoriesRedirect';

export default function App() {
  return (
    <Routes>
      <Route path="/categories" element={<CategoriesRedirect />} />
      <Route path="*" element={<ExploreHero />} />
    </Routes>
  );
}
