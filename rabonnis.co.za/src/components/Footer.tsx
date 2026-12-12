import { ChevronRight, Home, MessageCircle, Phone } from 'lucide-react';

export function Footer() {
  return (
    <footer id="footer">
      <div className="footer-top">
        <div className="container">
          <div className="row">
            <div className="col-lg-4 col-md-6">
              <div className="footer-info">
                <h3><span>Rabboni's</span> Guest House</h3>
                <p className="pb-3"><em>Your home away from home</em></p>
                <p>113 Emmet Street<br />Vryheid<br />Abaqulusi, KwaZulu-Natal<br /><br /><strong>Phone:</strong> +27 76 824 6445<br /><strong>Email:</strong> info@rabbonisvhd.co.za</p>
                <div className="social-links mt-3">
                  <a href="#hero" className="social-link" aria-label="Home"><Home size={16} /></a>
                  <a href="#contact" className="social-link" aria-label="Messages"><MessageCircle size={16} /></a>
                  <a href="tel:+27768246445" className="social-link" aria-label="Phone"><Phone size={16} /></a>
                </div>
              </div>
            </div>

            <div className="col-lg-2 col-md-6 footer-links">
              <h4>Explore</h4>
              <ul>
                <li><ChevronRight size={14} /> <a href="#hero">Home</a></li>
                <li><ChevronRight size={14} /> <a href="#about">About us</a></li>
                <li><ChevronRight size={14} /> <a href="#services">Services</a></li>
                <li><ChevronRight size={14} /> <a href="#portfolio">Gallery</a></li>
                <li><ChevronRight size={14} /> <a href="#contact">Contact</a></li>
              </ul>
            </div>

            <div className="col-lg-2 col-md-6 footer-links">
              <h4>Our services</h4>
              <ul>
                <li><ChevronRight size={14} /> <a href="#services">Accommodation</a></li>
                <li><ChevronRight size={14} /> <a href="#services">Events</a></li>
                <li><ChevronRight size={14} /> <a href="#services">Partnerships</a></li>
                <li><ChevronRight size={14} /> <a href="#services">Guest relations</a></li>
              </ul>
            </div>

            <div className="col-lg-4 col-md-6 footer-newsletter">
              <h4>Stay in touch</h4>
              <p>Get updates on special offers and upcoming stays.</p>
              <form action="mailto:info@rabbonisvhd.co.za" method="post" encType="text/plain">
                <input type="email" name="email" placeholder="Your email address" required />
                <button type="submit">Subscribe</button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <div className="copyright">&copy; {new Date().getFullYear()} <strong><span>Rabboni's</span> Guest House</strong>. All Rights Reserved.</div>
        <div className="credits">Simple comfort, warm hospitality. <a href="/admin">Staff login</a></div>
      </div>
    </footer>
  );
}
