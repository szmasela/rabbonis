import type { LucideIcon } from 'lucide-react';
import { BedDouble, CalendarHeart, Star, Users } from 'lucide-react';

export type GalleryItem = {
  image: string;
  category: string;
  title: string;
};

export type Testimonial = {
  quote: string;
  image: string;
  name: string;
  role: string;
};

export type ServiceItem = {
  icon: LucideIcon;
  title: string;
  description: string;
};

export type StatItem = {
  icon: LucideIcon;
  value: number;
  suffix?: string;
  label: string;
};

export const galleryItems: GalleryItem[] = [
  { image: '/img/portfolio/portfolio-ou6.jpg', category: 'filter-out', title: 'Sitting Out' },
  { image: '/img/portfolio/portfolio-rm7.jpg', category: 'filter-rooms', title: 'Room 4' },
  { image: '/img/portfolio/portfolio-ou3.jpg', category: 'filter-out', title: 'Outside 2' },
  { image: '/img/portfolio/portfolio-in5.jpg', category: 'filter-in', title: 'Inside 2' },
  { image: '/img/portfolio/portfolio-rm3.jpg', category: 'filter-rooms', title: 'Rooms 2' },
  { image: '/img/portfolio/portfolio-ou4.jpg', category: 'filter-out', title: 'Outside 3' },
  { image: '/img/portfolio/portfolio-in2.jpg', category: 'filter-in', title: 'Inside 1' },
  { image: '/img/portfolio/portfolio-in1.jpg', category: 'filter-in', title: 'Inside 3' },
  { image: '/img/portfolio/portfolio-rm10.jpg', category: 'filter-rooms', title: 'Rooms 3' },
  { image: '/img/portfolio/portfolio-in4.jpg', category: 'filter-in', title: 'Inside 4' },
  { image: '/img/portfolio/portfolio-rm8.jpg', category: 'filter-rooms', title: 'Room 6' },
  { image: '/img/portfolio/portfolio-rm12.jpg', category: 'filter-rooms', title: 'Room 8' },
  { image: '/img/portfolio/portfolio-in12.jpg', category: 'filter-in', title: 'Inside 5' },
  { image: '/img/portfolio/portfolio-in6.jpg', category: 'filter-in', title: 'Inside 6' },
  { image: '/img/portfolio/portfolio-rm11.jpg', category: 'filter-rooms', title: 'Rooms 11' },
  { image: '/img/portfolio/portfolio-ou9.jpg', category: 'filter-out', title: 'Outside' },
];

export const testimonials: Testimonial[] = [
  { quote: 'The rooms were clean, calm, and comfortable. We felt at home the moment we arrived.', image: '/img/testimonials/testimonials-1.jpg', name: 'Saul Goodman', role: 'Entrepreneur' },
  { quote: 'Friendly staff, a great location, and a very relaxing stay. It is exactly what we needed.', image: '/img/testimonials/testimonials-2.jpg', name: 'Sara Wilsson', role: 'Designer' },
  { quote: 'Simple, welcoming, and well looked after. We had a great stay and would book again.', image: '/img/testimonials/testimonials-3.jpg', name: 'Jena Karlis', role: 'Store Owner' },
  { quote: 'A lovely guest house with a warm atmosphere. Everything felt easy and comfortable.', image: '/img/testimonials/testimonials-4.jpg', name: 'Matt Brandon', role: 'Freelancer' },
  { quote: 'It felt like a proper home away from home. The service and comfort were excellent.', image: '/img/testimonials/testimonials-5.jpg', name: 'John Larson', role: 'Entrepreneur' },
];

export const serviceItems: ServiceItem[] = [
  { icon: BedDouble, title: 'Comfortable stays', description: 'Rest well in clean, quiet rooms designed for a easy and relaxing stay.' },
  { icon: CalendarHeart, title: 'Events and hosting', description: 'We help with birthdays, family gatherings, and small events in a warm setting.' },
  { icon: Users, title: 'Local business support', description: 'We welcome travellers, teams, and partners who are passing through Vryheid.' },
  { icon: Star, title: 'Friendly service', description: 'Our team is here to make things simple, smooth, and comfortable from check-in to checkout.' },
];

export const stats: StatItem[] = [
  { icon: Users, value: 3500, suffix: '+', label: 'Happy guests' },
  { icon: Star, value: 500, suffix: '+', label: 'Good reviews' },
  { icon: CalendarHeart, value: 10, suffix: '+', label: 'Years of care' },
];
