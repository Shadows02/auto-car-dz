import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  Facebook,
  Instagram,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Sparkles,
  Tag,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { getFeaturedVehicles } from '@/services/vehicleService';
import type { Vehicle } from '@/types';
import { buildWhatsAppUrl, resolveAssetUrl } from '@/utils/format';
import { VehicleCard } from '@/components/VehicleCard';

export const HomePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();
  const [featured, setFeatured] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  const heroHeadline = lang === 'ar' ? settings.hero_headline_ar : settings.hero_headline_fr;
  const heroDesc = lang === 'ar' ? settings.hero_description_ar : settings.hero_description_fr;
  const heroCta = lang === 'ar' ? settings.hero_cta_ar : settings.hero_cta_fr;
  const aboutDesc = lang === 'ar' ? settings.about_description_ar : settings.about_description_fr;
  const address = lang === 'ar' ? settings.address_ar : settings.address_fr;
  const hours = lang === 'ar' ? settings.business_hours_ar : settings.business_hours_fr;

  useDocumentMeta({
    title: `${settings.showroom_name} — ${t.brand.slogan}`,
    description: heroDesc,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    getFeaturedVehicles()
      .then((list) => {
        if (active) setFeatured(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const whatsappDirectUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    lang === 'ar'
      ? 'السلام عليكم، أرغب في الاستفسار لدى معرض AUTO CAR DZ.'
      : 'Bonjour AUTO CAR DZ, je souhaite vous contacter.',
  );

  const whyIcons = [Sparkles, Eye, Layers, Tag, ShieldCheck];

  return (
    <div>
      {/* B. HERO SECTION */}
      <section className="relative min-h-[78vh] sm:min-h-[84vh] flex items-center bg-[#151515] overflow-hidden">
        <motion.div
          initial={{ scale: 1.07, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0"
        >
          <img
            src={resolveAssetUrl('/assets/images/hero-showroom.jpg')}
            alt={settings.showroom_name}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151515] via-[#151515]/55 to-[#151515]/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#151515]/85 via-[#151515]/35 to-transparent rtl:bg-gradient-to-l" />
        </motion.div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2.5 mb-5">
              <span className="w-8 h-[2px] bg-[#D52D27]" />
              <span className="text-xs font-bold uppercase tracking-[0.22em] text-neutral-300">
                {t.hero.eyebrow}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-[1.12] tracking-tight">
              {heroHeadline}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-neutral-300 leading-relaxed max-w-xl">
              {heroDesc}
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3.5">
              <Link
                to="/cars"
                className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#D52D27] hover:bg-[#B5221D] text-white text-xs sm:text-sm font-bold uppercase tracking-[0.12em] transition-colors"
              >
                <span>{heroCta}</span>
                <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
              </Link>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 px-7 py-4 border border-white/40 hover:border-white hover:bg-white/10 text-white text-xs sm:text-sm font-bold uppercase tracking-[0.12em] transition-colors"
              >
                {t.hero.secondaryCta}
              </a>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <a
          href="#featured"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 hidden sm:flex flex-col items-center gap-1.5 text-neutral-400 hover:text-white transition-colors"
        >
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em]">
            {t.hero.scroll}
          </span>
          <motion.div
            animate={{ y: [0, 5, 0] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
          >
            <ArrowDown className="w-4 h-4" />
          </motion.div>
        </a>
      </section>

      {/* C. FEATURED VEHICLES */}
      <section id="featured" className="py-20 sm:py-24 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-2">
                <span className="w-5 h-[2px] bg-[#D52D27]" />
                <span>{t.featured.eyebrow}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#151515] tracking-tight">
                {t.featured.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#777777] max-w-xl">
                {t.featured.subtitle}
              </p>
            </div>

            <Link
              to="/cars"
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#151515] hover:bg-[#D52D27] text-white text-xs font-bold uppercase tracking-[0.14em] transition-colors self-start md:self-auto"
            >
              <span>{t.featured.viewAll}</span>
              <ArrowRight className="w-4 h-4 rtl:-scale-x-100" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[0, 1, 2].map((i) => (
                <div key={i} className="bg-white border border-neutral-200 h-[420px] animate-pulse" />
              ))}
            </div>
          ) : featured.length === 0 ? (
            <div className="bg-white border border-neutral-200 p-12 text-center">
              <p className="text-[#777777]">{t.featured.empty}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featured.map((vehicle, index) => (
                <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* H. ABOUT US */}
      <section id="about" className="py-20 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6">
              <div className="relative aspect-[16/11] bg-[#F5F5F5] overflow-hidden">
                <img
                  src={resolveAssetUrl('/assets/images/showroom-about.jpg')}
                  alt={settings.showroom_name}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-[#151515]/80 to-transparent p-6">
                  <span className="text-xs font-bold uppercase tracking-[0.22em] text-white/90">
                    {t.brand.slogan}
                  </span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-3">
                <span className="w-5 h-[2px] bg-[#D52D27]" />
                <span>{t.about.eyebrow}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#151515] tracking-tight">
                {t.about.title}
              </h2>
              <p className="mt-5 text-base text-[#777777] leading-relaxed">{aboutDesc}</p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-5 bg-[#F5F5F5] border-s-2 border-[#D52D27]">
                  <h3 className="text-sm font-bold text-[#151515] mb-1.5">
                    {t.about.missionTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#777777] leading-relaxed">
                    {t.about.missionText}
                  </p>
                </div>
                <div className="p-5 bg-[#F5F5F5] border-s-2 border-[#15965A]">
                  <h3 className="text-sm font-bold text-[#151515] mb-1.5">
                    {t.about.visionTitle}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#777777] leading-relaxed">
                    {t.about.visionText}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  to="/sell"
                  className="px-5 py-3 border border-[#151515] text-xs font-bold uppercase tracking-[0.12em] text-[#151515] hover:bg-[#151515] hover:text-white transition-colors"
                >
                  {t.nav.sellCar}
                </Link>
                <Link
                  to="/exchange"
                  className="px-5 py-3 border border-neutral-300 text-xs font-bold uppercase tracking-[0.12em] text-[#151515] hover:border-[#151515] transition-colors"
                >
                  {t.nav.exchange}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* I. WHY CHOOSE AUTO CAR DZ */}
      <section className="py-20 sm:py-24 bg-[#151515] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-14">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-3">
              <span className="w-5 h-[2px] bg-[#D52D27]" />
              <span>{t.whyUs.eyebrow}</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{t.whyUs.title}</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {t.whyUs.items.map((item, idx) => {
              const Icon = whyIcons[idx] || CheckCircle2;
              return (
                <div
                  key={item.title}
                  className="p-7 border border-neutral-800 bg-neutral-900/50 hover:border-neutral-600 transition-colors"
                >
                  <div className="w-11 h-11 flex items-center justify-center bg-white/5 border border-white/10 text-[#D52D27] mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2.5 text-sm text-neutral-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* J. CONTACT SECTION */}
      <section id="contact" className="py-20 sm:py-24 bg-[#F5F5F5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-3">
                <span className="w-5 h-[2px] bg-[#D52D27]" />
                <span>{t.contact.eyebrow}</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#151515] tracking-tight">
                {t.contact.title}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#777777] leading-relaxed">
                {t.contact.subtitle}
              </p>

              <div className="mt-8 space-y-4">
                <div className="bg-white p-4 border border-neutral-200 flex items-start gap-3.5">
                  <Phone className="w-5 h-5 text-[#D52D27] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                      {t.contact.phone}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#151515]" dir="ltr">
                      {settings.phone}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 border border-neutral-200 flex items-start gap-3.5">
                  <MessageCircle className="w-5 h-5 text-[#15965A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                      {t.contact.whatsapp}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#151515]" dir="ltr">
                      +{settings.whatsapp_number}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 border border-neutral-200 flex items-start gap-3.5">
                  <Mail className="w-5 h-5 text-[#151515] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                      {t.contact.email}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#151515]" dir="ltr">
                      {settings.email}
                    </p>
                  </div>
                </div>

                <div className="bg-white p-4 border border-neutral-200 flex items-start gap-3.5">
                  <MapPin className="w-5 h-5 text-[#D52D27] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                      {t.contact.address}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#151515]">{address}</p>
                  </div>
                </div>

                <div className="bg-white p-4 border border-neutral-200 flex items-start gap-3.5">
                  <Clock className="w-5 h-5 text-[#151515] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#777777]">
                      {t.contact.hours}
                    </p>
                    <p className="mt-0.5 text-sm font-semibold text-[#151515]">{hours}</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#15965A] hover:bg-[#117a49] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.contact.openWhatsapp}</span>
                </a>

                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3.5 bg-white border border-neutral-300 hover:border-[#151515] text-xs font-bold text-[#151515] transition-colors"
                  >
                    <Facebook className="w-4 h-4" />
                    <span>Facebook</span>
                  </a>
                )}

                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3.5 bg-white border border-neutral-300 hover:border-[#151515] text-xs font-bold text-[#151515] transition-colors"
                  >
                    <Instagram className="w-4 h-4" />
                    <span>Instagram</span>
                  </a>
                )}

                {settings.tiktok_url && (
                  <a
                    href={settings.tiktok_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-3.5 bg-white border border-neutral-300 hover:border-[#151515] text-xs font-bold text-[#151515] transition-colors"
                  >
                    <span>TikTok</span>
                  </a>
                )}
              </div>
            </div>

            {/* Map Embed / Placeholder */}
            <div className="lg:col-span-7">
              <div className="h-full min-h-[380px] bg-white border border-neutral-200 overflow-hidden flex flex-col">
                {settings.maps_embed_url ? (
                  <iframe
                    src={settings.maps_embed_url}
                    title="AUTO CAR DZ Location"
                    className="w-full h-full min-h-[420px] border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center p-10 text-center bg-gradient-to-br from-neutral-50 to-neutral-100">
                    <div className="w-14 h-14 bg-white border border-neutral-200 flex items-center justify-center text-[#D52D27] mb-4">
                      <MapPin className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-bold text-[#151515]">
                      {t.contact.mapPlaceholderTitle}
                    </h3>
                    <p className="mt-2 text-sm text-[#777777] max-w-md">
                      {t.contact.mapPlaceholderDesc}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
