import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import type { GalleryItem } from '../data/siteData';

type Props = {
  items: GalleryItem[];
};

const filters = [
  { label: 'All', value: '*' },
  { label: 'Outside', value: 'filter-out' },
  { label: 'Inside', value: 'filter-in' },
  { label: 'Rooms', value: 'filter-rooms' },
];

export function GallerySection({ items }: Props) {
  const [activeFilter, setActiveFilter] = useState('*');
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [itemsPerView, setItemsPerView] = useState(3);
  const [isPaused, setIsPaused] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const visibleItems = activeFilter === '*'
    ? items
    : items.filter((item) => item.category === activeFilter);
  const trackItemCount = Math.max(visibleItems.length, itemsPerView);
  const maxSlide = Math.max(visibleItems.length - itemsPerView, 0);

  useEffect(() => {
    const updateItemsPerView = () => {
      setItemsPerView(window.innerWidth <= 767 ? 1 : window.innerWidth <= 991 ? 2 : 3);
    };
    updateItemsPerView();
    window.addEventListener('resize', updateItemsPerView, { passive: true });
    return () => window.removeEventListener('resize', updateItemsPerView);
  }, []);

  useEffect(() => {
    setCurrentSlide((slide) => Math.min(slide, maxSlide));
  }, [maxSlide]);

  useEffect(() => {
    if (isPaused || selectedImage || visibleItems.length <= itemsPerView) return;
    const interval = window.setInterval(() => {
      setCurrentSlide((slide) => slide >= maxSlide ? 0 : slide + 1);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [currentSlide, isPaused, itemsPerView, maxSlide, selectedImage, visibleItems.length]);

  useEffect(() => {
    if (selectedImage && dialogRef.current && !dialogRef.current.open) {
      dialogRef.current.showModal();
    }
  }, [selectedImage]);

  const closeDialog = () => {
    dialogRef.current?.close();
    setSelectedImage(null);
  };

  return (
    <section id="portfolio" className="portfolio">
      <div className="container">
        <div className="section-title" data-aos="fade-in" data-aos-delay="100">
          <h2>Gallery</h2>
          <p>A look at the rooms, spaces, and moments that make our guest house feel like home.</p>
        </div>

        <div className="row" data-aos="fade-in">
          <div className="col-lg-12 d-flex justify-content-center">
            <ul id="portfolio-flters" aria-label="Filter gallery">
              {filters.map(({ label, value }) => (
                <li key={value} className={activeFilter === value ? 'filter-active' : ''}>
                  <button
                    type="button"
                    aria-pressed={activeFilter === value}
                    onClick={() => {
                      setActiveFilter(value);
                      setCurrentSlide(0);
                    }}
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div
          className="gallery-carousel"
          data-aos="fade-up"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onFocus={() => setIsPaused(true)}
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsPaused(false);
          }}
        >
          <div className="gallery-carousel-toolbar">
            <p aria-live="polite">{visibleItems.length ? `${currentSlide + 1}-${Math.min(currentSlide + itemsPerView, visibleItems.length)} of ${visibleItems.length} photos` : 'No photos in this category'}</p>
            {visibleItems.length > itemsPerView && (
              <div className="gallery-carousel-controls" aria-label="Gallery controls">
                <button type="button" aria-label="Previous photos" onClick={() => setCurrentSlide((slide) => Math.max(slide - 1, 0))} disabled={currentSlide === 0}>
                  <ArrowLeft size={18} />
                </button>
                <button type="button" aria-label="Next photos" onClick={() => setCurrentSlide((slide) => Math.min(slide + 1, maxSlide))} disabled={currentSlide === maxSlide}>
                  <ArrowRight size={18} />
                </button>
              </div>
            )}
          </div>
          <div className="gallery-carousel-viewport" role="region" aria-roledescription="carousel" aria-label="Guest house photos">
            <div
              className="gallery-carousel-track"
              style={{
                width: `${trackItemCount * 100 / itemsPerView}%`,
                transform: `translate3d(-${currentSlide * 100 / trackItemCount}%, 0, 0)`,
              }}
            >
              {visibleItems.map((item, index) => (
                <div
                  key={item.title}
                  className="gallery-carousel-slide"
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${visibleItems.length}`}
                  style={{ flexBasis: `${100 / trackItemCount}%` }}
                >
                  <div className="portfolio-wrap">
                    <img src={item.image} className="img-fluid" alt={item.title} />
                    <div className="portfolio-links">
                      <button
                        type="button"
                        className="portfolio-lightbox"
                        aria-label={`View ${item.title}`}
                        onClick={() => setSelectedImage(item)}
                      >
                        <ArrowRight size={20} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <dialog
        ref={dialogRef}
        className="gallery-dialog"
        aria-label={selectedImage?.title ?? 'Gallery image'}
        onClose={() => setSelectedImage(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) closeDialog();
        }}
      >
        <button type="button" className="gallery-dialog-close" onClick={closeDialog} aria-label="Close image viewer">
          <X size={22} />
        </button>
        {selectedImage && <img src={selectedImage.image} alt={selectedImage.title} />}
      </dialog>
    </section>
  );
}
