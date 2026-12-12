import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';

export function ContactSection() {
  return (
    <section id="contact" className="contact section-bg">
      <div className="container" data-aos="fade-up">
        <div className="section-title">
          <h2>Contact us</h2>
          <p>We are happy to help with bookings, questions, or a quick chat before your visit.</p>
        </div>

        <div className="row g-4">
          <div className="col-lg-6">
            <div className="info-box mb-4">
              <span className="info-icon"><MapPin size={20} /></span>
              <div><h3>Our address</h3><p>113 Emmet Street, Vryheid, Abaqulusi, KwaZulu-Natal</p></div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="info-box mb-4">
              <span className="info-icon"><Mail size={20} /></span>
              <div><h3>Email us</h3><p>info@rabbonisvhd.co.za</p></div>
            </div>
          </div>
          <div className="col-lg-3 col-md-6">
            <div className="info-box mb-4">
              <span className="info-icon"><Phone size={20} /></span>
              <div><h3>Call us</h3><p>+27 76 824 6445</p></div>
            </div>
          </div>
        </div>

        <div className="row contact-panel">
          <div className="col-lg-6">
            <iframe className="mb-4 mb-lg-0" src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3530.190704567115!2d30.77908067505593!3d-27.773097529700642!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1eee2e9359de8ad9%3A0x6cf17a48d5641f48!2s113%20Emmet%20St%2C%20Vryheid%2C%203100!5e0!3m2!1sen!2sza!4v1692646816612!5m2!1sen!2sza" title="Rabboni's Guest House location" style={{ border: 0, width: '100%', height: 384 }} allowFullScreen />
          </div>

          <div className="col-lg-6 d-flex flex-column justify-content-center align-items-center text-center whatsapp-panel">
            <div className="whatsapp-badge"><MessageCircle size={22} /> WhatsApp</div>
            <h3>Quick chat</h3>
            <div className="whatsapp-qr"><img src="/img/whatsapp-qr.svg" alt="WhatsApp QR Code" /></div>
            <p>Scan the QR code to message us directly.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
