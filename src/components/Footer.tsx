import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { buildWhatsAppUrl } from '@/utils/format';
import { BrandLogo } from './BrandLogo';

export const Footer: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();
  const year = new Date().getFullYear();

  const address = lang === 'ar' ? settings.address_ar : settings.address_fr;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    lang === 'ar'
      ? 'السلام عليكم، أتواصل معكم عبر موقع AUTO CAR DZ.'
      : 'Bonjour AUTO CAR DZ, je vous contacte depuis votre site web.',
  );

  return (
    <footer className="bg-[#151515] text-white border-t border-neutral-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-block">
              <BrandLogo variant="dark" size="lg" />
            </Link>
            <p className="mt-4 text-sm text-neutral-400 leading-relaxed">
              {lang === 'ar' ? settings.hero_description_ar : settings.hero_description_fr}
            </p>
            <div className="mt-6 flex items-center gap-3">
              {settings.facebook_url && (
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#D52D27] hover:text-white transition-colors"
                >
                  <Facebook className="w-4 h-4" />
                </a>
              )}
              {settings.instagram_url && (
                <a
                  href={settings.instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#D52D27] hover:text-white transition-colors"
                >
                  <Instagram className="w-4 h-4" />
                </a>
              )}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="WhatsApp"
                className="w-9 h-9 border border-neutral-700 flex items-center justify-center text-neutral-300 hover:border-[#15965A] hover:text-[#15965A] transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400 mb-4">
              {t.footer.navigation}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.home}
                </Link>
              </li>
              <li>
                <Link to="/cars" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.ourCars}
                </Link>
              </li>
              <li>
                <Link to="/#about" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.about}
                </Link>
              </li>
              <li>
                <Link to="/#contact" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.contact}
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400 mb-4">
              {t.footer.services}
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/buy" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.buyCar}
                </Link>
              </li>
              <li>
                <Link to="/sell" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.sellCar}
                </Link>
              </li>
              <li>
                <Link to="/exchange" className="text-neutral-300 hover:text-white transition-colors">
                  {t.nav.exchange}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-neutral-400 mb-4">
              {t.footer.contactTitle}
            </h4>
            <ul className="space-y-3 text-sm text-neutral-300">
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#D52D27] shrink-0 mt-0.5" />
                <span dir="ltr">{settings.phone}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#D52D27] shrink-0 mt-0.5" />
                <span dir="ltr" className="break-all">{settings.email}</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D52D27] shrink-0 mt-0.5" />
                <span>{address}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-neutral-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
          <p>
            © {year} {settings.showroom_name}. {t.footer.rights}
          </p>
          <div className="flex items-center gap-4">
            <span className="tracking-[0.18em] uppercase text-neutral-400">
              {t.brand.slogan}
            </span>
            <Link to="/admin/login" className="text-neutral-500 hover:text-neutral-300 transition-colors">
              {t.footer.adminLink}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
