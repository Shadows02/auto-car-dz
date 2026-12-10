import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Menu, MessageCircle, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { buildWhatsAppUrl, cn } from '@/utils/format';
import { BrandLogo } from './BrandLogo';

export const Navbar: React.FC = () => {
  const { lang, setLang, enabledLanguages, t } = useLanguage();
  const { settings } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search, location.hash]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleHashNav = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const target = document.getElementById(hash.replace('#', ''));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    lang === 'ar'
      ? 'السلام عليكم، أرغب في التواصل مع معرض AUTO CAR DZ.'
      : 'Bonjour AUTO CAR DZ, je souhaite obtenir des renseignements.',
  );

  const navItems = [
    { label: t.nav.home, to: '/', type: 'route' as const },
    { label: t.nav.ourCars, to: '/cars', type: 'route' as const },
    { label: t.nav.buyCar, to: '/buy', type: 'route' as const },
    { label: t.nav.sellCar, to: '/sell', type: 'route' as const },
    { label: t.nav.exchange, to: '/exchange', type: 'route' as const },
    { label: t.nav.about, to: '#about', type: 'hash' as const },
    { label: t.nav.contact, to: '#contact', type: 'hash' as const },
  ];

  return (
    <header
      className={cn(
        'sticky top-0 z-40 w-full transition-all duration-300 border-b',
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-neutral-200 shadow-xs'
          : 'bg-white border-neutral-200',
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <Link to="/" className="shrink-0 flex items-center" aria-label={settings.showroom_name}>
          <BrandLogo variant="light" size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden xl:flex items-center gap-7" aria-label="Primary Navigation">
          {navItems.map((item) =>
            item.type === 'route' ? (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'text-sm font-semibold tracking-wide transition-colors relative py-1',
                    isActive
                      ? 'text-[#D52D27]'
                      : 'text-[#151515] hover:text-[#D52D27]',
                  )
                }
              >
                {item.label}
              </NavLink>
            ) : (
              <button
                key={item.to}
                type="button"
                onClick={() => handleHashNav(item.to)}
                className="text-sm font-semibold tracking-wide text-[#151515] hover:text-[#D52D27] transition-colors py-1"
              >
                {item.label}
              </button>
            ),
          )}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Language Switcher */}
          {enabledLanguages.length > 1 && (
            <div
              className="inline-flex items-center border border-neutral-300 bg-[#F5F5F5] p-0.5"
              role="group"
              aria-label={t.nav.language}
            >
              {enabledLanguages.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => setLang(code)}
                  className={cn(
                    'px-2.5 py-1 text-xs font-bold uppercase transition-colors',
                    lang === code
                      ? 'bg-[#151515] text-white'
                      : 'text-[#777777] hover:text-[#151515]',
                  )}
                >
                  {code === 'ar' ? 'AR' : 'FR'}
                </button>
              ))}
            </div>
          )}

          {/* WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2.5 bg-[#15965A] hover:bg-[#117a49] text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{t.nav.whatsappCta}</span>
          </a>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="xl:hidden inline-flex items-center justify-center w-10 h-10 border border-neutral-300 text-[#151515] hover:bg-[#F5F5F5] transition-colors"
            aria-label={mobileOpen ? t.nav.close : t.nav.menu}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Animated Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="xl:hidden overflow-hidden bg-white border-t border-neutral-200"
          >
            <div className="px-4 py-5 space-y-1">
              {navItems.map((item) =>
                item.type === 'route' ? (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'block px-3 py-3 text-base font-semibold border-b border-neutral-100',
                        isActive ? 'text-[#D52D27]' : 'text-[#151515]',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                ) : (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => handleHashNav(item.to)}
                    className="w-full text-start block px-3 py-3 text-base font-semibold text-[#151515] border-b border-neutral-100"
                  >
                    {item.label}
                  </button>
                ),
              )}

              <div className="pt-4 flex items-center justify-between gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 bg-[#15965A] text-white text-sm font-semibold"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.nav.whatsappCta}</span>
                </a>
                {enabledLanguages.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
                    className="inline-flex items-center gap-2 px-4 py-3 border border-neutral-300 text-sm font-semibold text-[#151515]"
                  >
                    <Globe className="w-4 h-4" />
                    <span>{lang === 'ar' ? 'Français' : 'العربية'}</span>
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
