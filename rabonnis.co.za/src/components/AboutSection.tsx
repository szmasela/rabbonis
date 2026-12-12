import { ChevronRight, Clock3, MapPin, Users } from 'lucide-react';

export function AboutSection() {
  return (
    <section id="about" className="about">
      <div className="container">
        <div className="section-title" data-aos="fade-in" data-aos-delay="100">
          <h2>About us</h2>
        </div>
        <div className="row no-gutters">
          <div className="content col-xl-5 d-flex align-items-stretch" data-aos="fade-up">
            <div className="content">
              <h3>Warm stays, simple comfort.</h3>
              <p>Rabboni's Guest House is set at the corner of Emmett and Mark Streets, making it easy to reach from nearby routes and town areas. We offer a clean, comfortable place to rest, work, or stop over.</p>
              <div className="about-meta">
                <span><MapPin size={16} /> Vryheid, KwaZulu-Natal</span>
                <span><Clock3 size={16} /> Open all year</span>
              </div>
              <a href="#contact" className="about-btn">Plan your stay <ChevronRight size={18} /></a>
            </div>
          </div>

          <div className="col-xl-7 d-flex align-items-stretch">
            <div className="icon-boxes d-flex flex-column justify-content-center">
              <div className="row">
                <div className="col-md-6 icon-box" data-aos="fade-up" data-aos-delay="100">
                  <div className="feature-icon"><Clock3 size={24} /></div>
                  <h4>Our story</h4>
                  <p>We started in 2016 with one goal in mind: to give guests a welcoming, comfortable place to stay.</p>
                </div>
                <div className="col-md-6 icon-box" data-aos="fade-up" data-aos-delay="200">
                  <div className="feature-icon"><Users size={24} /></div>
                  <h4>Who we are</h4>
                  <p>Rabboni's is proudly owned by strong black women entrepreneurs who care deeply about service and comfort.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
