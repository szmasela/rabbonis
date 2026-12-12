import type { StatItem } from '../data/siteData';

type Props = {
  items: StatItem[];
};

export function StatsSection({ items }: Props) {
  return (
    <section id="counts" className="counts section-bg">
      <div className="container">
        <div className="row no-gutters">
          {items.map(({ icon: Icon, value, suffix, label }) => (
            <div key={label} className="col-lg-4 col-md-4 d-md-flex align-items-md-stretch">
              <div className="count-box">
                <Icon size={28} />
                <span className="purecounter">{value.toLocaleString()}{suffix}</span>
                <p><strong>{label}</strong></p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
