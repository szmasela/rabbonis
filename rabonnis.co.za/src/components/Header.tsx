import { useEffect, useLayoutEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react';

const navigation = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Stay', href: '#services' },
  { label: 'Gallery', href: '#portfolio' },
  { label: 'Availability', href: '/availability' },
  { label: 'Contact', href: '#contact' },
];

type Theme = 'light' | 'dark';

type HeaderProps = {
  trailingActions?: ReactNode;
};

export function Header({ trailingActions }: HeaderProps) {
  const isHomePage = window.location.pathname === '/' || window.location.pathname === '/index.html';
  const [theme, setTheme] = useState<Theme>(() =>
    localStorage.getItem('rabonnis-theme') === 'dark' ? 'dark' : 'light',
  );
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [scrolled, setScrolled] = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('rabonnis-theme', theme);
    document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')?.setAttribute(
      'content',
      theme === 'dark' ? '#0b1825' : '#f8fcff',
    );
  }, [theme]);

  useEffect(() => {
    const updateFromScroll = () => {
      setScrolled(window.scrollY > 24);
      if (!isHomePage) return;
      const marker = window.scrollY + 150;
      let currentSection = 'hero';
      for (const item of navigation.filter((entry) => entry.href.startsWith('#'))) {
        const section = document.querySelector<HTMLElement>(item.href);
        if (section && section.offsetTop <= marker) currentSection = item.href.slice(1);
      }
      setActiveSection(currentSection);
    };

    updateFromScroll();
    window.addEventListener('scroll', updateFromScroll, { passive: true });
    return () => window.removeEventListener('scroll', updateFromScroll);
  }, [isHomePage]);

  const sectionHref = (href: string) => href.startsWith('#') && !isHomePage ? `/${href}` : href;
  const isActiveLink = (href: string) => href.startsWith('#')
    ? isHomePage && activeSection === href.slice(1)
    : window.location.pathname === href || (href === '/availability' && window.location.pathname === '/availability/');

  return (
    <header id="header" className={`site-header${scrolled ? ' header-scrolled' : ''}`}>
      <div className="header-inner container">
        <a href={sectionHref('#hero')} className="brand-mark" onClick={() => setMenuOpen(false)} aria-label="Rabboni's Guest House home">
          <img src="/img/rlogo.svg" alt="" />
          <span><strong>Rabboni's</strong><small>GUEST HOUSE <i /></small></span>
        </a>

        <button
          type="button"
          className="mobile-nav-toggle"
          aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
          aria-expanded={menuOpen}
          aria-controls="navbar"
          onClick={() => setMenuOpen(!menuOpen)}
        >
          {menuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>

        <nav id="navbar" className={`main-navigation${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
          {navigation.map(({ label, href }) => (
            <a
              key={href}
              className={`nav-link${isActiveLink(href) ? ' active' : ''}`}
              href={sectionHref(href)}
              aria-current={isActiveLink(href) ? 'location' : undefined}
              onClick={() => setMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>

        <div className="header-actions">
          {trailingActions}
          <button
            type="button"
            className="theme-toggle"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <a className="header-booking" href={sectionHref('#contact')}>Book a stay <ArrowUpRight size={16} /></a>
        </div>
      </div>
    </header>
  );
}
