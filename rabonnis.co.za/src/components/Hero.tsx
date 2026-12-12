import { ArrowRight, ChevronDown, Sparkles } from 'lucide-react';

export function Hero() {
  return (
    <section id="hero">
      <div className="hero-container" data-aos="fade-up">
        <span className="eyebrow"><Sparkles size={16} /> Vryheid hospitality</span>
        <img src="/img/logo.svg" className="hero-logo" alt="Rabboni's Guest House" />
        <h1>Comfort, style, and a warm welcome.</h1>
        <p>Your home away from home in the heart of Vryheid.</p>
        <div className="hero-actions">
          <a href="#about" className="btn btn-primary btn-pill btn-get-started scrollto">Explore more <ArrowRight size={18} /></a>
          <a href="#contact" className="btn btn-secondary btn-pill scrollto">Book a stay</a>
        </div>
        <a href="#about" className="scroll-indicator scrollto" aria-label="Go to about section"><ChevronDown size={20} /></a>
      </div>
    </section>
  );
}
