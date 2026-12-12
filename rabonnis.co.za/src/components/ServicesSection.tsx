import type { ServiceItem } from '../data/siteData';

type Props = {
  items: ServiceItem[];
};

export function ServicesSection({ items }: Props) {
  return (
    <section id="services" className="services">
      <div className="container">
        <div className="section-title" data-aos="fade-in" data-aos-delay="100">
          <h2>What we offer</h2>
          <p>We keep things simple, comfortable, and welcoming, with service that helps you feel at ease.</p>
        </div>

        <div className="row">
          {items.map(({ icon: Icon, title, description }, index) => (
            <div key={title} className="col-md-6 col-lg-3 d-flex align-items-stretch mb-5 mb-lg-0">
              <div className="icon-box" data-aos="fade-up" data-aos-delay={index * 100}>
                <div className="icon"><Icon size={24} /></div>
                <h4 className="title">{title}</h4>
                <p className="description">{description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
