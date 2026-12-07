import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'overview', label: 'OVERVIEW' },
  { id: 'design', label: 'DESIGN' },
  { id: 'engineering', label: 'ENGINEERING' },
  { id: 'specifications', label: 'SPECIFICATIONS' }
] as const;

interface NavbarProps {
  visible?: boolean;
}

export function Navbar({ visible = true }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [activeId, setActiveId] = useState<string>('overview');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 48);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -50% 0px' }
    );

    for (const item of NAV_ITEMS) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const handleNavClick = (id: string) => {
    setMobileOpen(false);
    setActiveId(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-all duration-700 ${
        visible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      } ${
        scrolled || mobileOpen
          ? 'border-b border-white/12 bg-[#101113]/85 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-6 sm:px-10 lg:px-16">
        <a
          href="#overview"
          className="font-display text-xs font-medium tracking-[0.22em] text-[#F4F3EF] transition-opacity hover:opacity-80"
        >
          FORM / 01
        </a>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-10 md:flex" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeId === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => handleNavClick(item.id)}
                data-active={isActive}
                className={`nav-link-underline text-[11px] font-medium tracking-[0.2em] transition-colors ${
                  isActive ? 'text-[#F4F3EF]' : 'text-[#A3A5A8] hover:text-[#F4F3EF]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Compact mobile toggle */}
        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center text-[#F4F3EF] md:hidden"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-panel"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <X className="h-5 w-5" strokeWidth={1.5} /> : <Menu className="h-5 w-5" strokeWidth={1.5} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-panel"
          aria-label="Mobile navigation"
          className="border-t border-white/12 bg-[#101113] px-6 py-6 md:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item, idx) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex min-h-[44px] items-center justify-between border-b border-white/8 py-3 text-xs tracking-[0.2em] transition-colors ${
                      isActive ? 'text-[#F4F3EF]' : 'text-[#A3A5A8]'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="text-[10px] text-[#C7CBD0]/70">0{idx + 1}</span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
