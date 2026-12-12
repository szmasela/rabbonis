import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { AboutSection } from './components/AboutSection';
import { ServicesSection } from './components/ServicesSection';
import { StatsSection } from './components/StatsSection';
import { GallerySection } from './components/GallerySection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { galleryItems, serviceItems, stats, testimonials } from './data/siteData';
import { useEffect, useState } from 'react';
import { AdminApp } from './features/admin/AdminApp';
import './features/admin/admin.css';
import { ScrollMotion } from './features/motion/ScrollMotion';
import { AvailabilityPage } from './components/AvailabilityPage';
import './components/availability.css';

function App() {
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    if (window.location.pathname.startsWith('/admin')) return;
    const updateBackToTop = () => setShowBackToTop(window.scrollY > 500);
    updateBackToTop();
    window.addEventListener('scroll', updateBackToTop, { passive: true });
    return () => window.removeEventListener('scroll', updateBackToTop);
  }, []);

  if (window.location.pathname.startsWith('/admin')) return <AdminApp />;
  if (window.location.pathname === '/availability' || window.location.pathname === '/availability/') return <AvailabilityPage />;

  return (
    <>
      <ScrollMotion />
      <Header />
      <main id="main">
        <Hero />
        <AboutSection />
        <ServicesSection items={serviceItems} />
        <StatsSection items={stats} />
        <GallerySection items={galleryItems} />
        <TestimonialsSection items={testimonials} />
        <ContactSection />
      </main>
      <Footer />
      <a href="#hero" className={`back-to-top${showBackToTop ? ' active' : ''}`} aria-label="Back to top" tabIndex={showBackToTop ? 0 : -1}><span>↑</span></a>
    </>
  );
}

export default App;
