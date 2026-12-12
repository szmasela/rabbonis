import { useEffect } from 'react';

export function ScrollMotion() {
  useEffect(() => {
    const elements = Array.from(document.querySelectorAll<HTMLElement>('[data-aos]'));
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('motion-ready', 'motion-visible'));
      return;
    }

    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('motion-visible');
        currentObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -32px 0px' });

    elements.forEach((element) => {
      element.classList.add('motion-ready');
      observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
