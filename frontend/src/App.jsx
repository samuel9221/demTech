import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import { ContentProvider } from './context/ContentContext.jsx';
import Layout from './components/layout/Layout.jsx';
import Home from './pages/Home.jsx';
import About from './pages/About.jsx';
import Services from './pages/Services.jsx';
import Products from './pages/Products.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import Portfolio from './pages/Portfolio.jsx';
import ProjectDetail from './pages/ProjectDetail.jsx';
import Team from './pages/Team.jsx';
import Contact from './pages/Contact.jsx';
import StyleGuide from './pages/StyleGuide.jsx';
import NotFound from './pages/NotFound.jsx';

const AdminApp = lazy(() => import('./admin/AdminApp.jsx'));

export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={<p style={{ padding: '2rem' }}>Loading…</p>}><AdminApp /></Suspense>} />
      <Route element={<ContentProvider><Layout /></ContentProvider>}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="services" element={<Services />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="portfolio" element={<Portfolio />} />
        <Route path="portfolio/:slug" element={<ProjectDetail />} />
        <Route path="team" element={<Team />} />
        <Route path="contact" element={<Contact />} />
        {import.meta.env.DEV && <Route path="style-guide" element={<StyleGuide />} />}
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
