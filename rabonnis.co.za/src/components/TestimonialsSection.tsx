import { MessageCircle } from 'lucide-react';
import type { Testimonial } from '../data/siteData';

type Props = {
  items: Testimonial[];
};

export function TestimonialsSection({ items }: Props) {
  return (
    <section id="testimonials" className="testimonials section-bg">
      <div className="container">
        <div className="section-title" data-aos="fade-in" data-aos-delay="100">
          <h2>What guests say</h2>
          <p>We are proud to welcome visitors who return for the comfort, care, and easy atmosphere.</p>
        </div>

        <div className="testimonials-slider swiper" data-aos="fade-up" data-aos-delay="100">
          <div className="swiper-wrapper">
            {items.map((item) => (
              <div key={item.name} className="swiper-slide">
                <div className="testimonial-item">
                  <p>
                    <span className="quote-mark"><MessageCircle size={18} /></span>
                    {item.quote}
                  </p>
                  <img src={item.image} className="testimonial-img" alt={item.name} />
                  <h3>{item.name}</h3>
                  <h4>{item.role}</h4>
                </div>
              </div>
            ))}
          </div>
          <div className="swiper-pagination" />
        </div>
      </div>
    </section>
  );
}
