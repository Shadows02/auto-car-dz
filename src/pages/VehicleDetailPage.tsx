import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Car,
  ChevronLeft,
  ChevronRight,
  Cpu,
  DoorOpen,
  Fuel,
  Gauge,
  Maximize2,
  MessageCircle,
  Palette,
  Settings2,
  ShieldCheck,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { getPublishedVehicles, getVehicleById } from '@/services/vehicleService';
import type { Vehicle } from '@/types';
import {
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  extractVehicleIdFromSlug,
  formatMileage,
  formatPriceDZD,
    getSortedImages,
  resolveAssetUrl,
} from '@/utils/format';
import { AvailabilityBadge } from '@/components/StatusBadge';
import { VehicleCard } from '@/components/VehicleCard';

export const VehicleDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [related, setRelated] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const vehicleId = slug ? extractVehicleIdFromSlug(slug) : '';

  useEffect(() => {
    let active = true;
    setLoading(true);
    setActiveIndex(0);

    Promise.all([getVehicleById(vehicleId), getPublishedVehicles()])
      .then(([found, all]) => {
        if (!active) return;
        setVehicle(found);
        if (found) {
          const others = all
            .filter((v) => v.id !== found.id)
            .sort((a, b) => (a.brand === found.brand ? -1 : b.brand === found.brand ? 1 : 0))
            .slice(0, 3);
          setRelated(others);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [vehicleId]);

  const images = vehicle ? getSortedImages(vehicle) : [];
  const activeImageUrl =
    images[activeIndex]?.image_url ||
    resolveAssetUrl('/assets/images/hero-showroom.jpg');

  useDocumentMeta({
    title: vehicle
      ? `${vehicle.brand} ${vehicle.model} ${vehicle.year} | ${settings.showroom_name}`
      : `${settings.showroom_name}`,
    description: vehicle
      ? (lang === 'ar' ? vehicle.description_ar : vehicle.description_fr) ||
        `${vehicle.brand} ${vehicle.model} ${vehicle.year}`
      : undefined,
    ogImage: activeImageUrl,
  });

  // Keyboard support in lightbox
  useEffect(() => {
    if (!lightboxOpen || images.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') setActiveIndex((i) => (i + 1) % images.length);
      if (e.key === 'ArrowLeft') setActiveIndex((i) => (i - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, images.length]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="h-[480px] bg-[#F5F5F5] animate-pulse" />
      </div>
    );
  }

  if (!vehicle) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <h1 className="text-3xl font-extrabold text-[#151515]">{t.notFound.title}</h1>
        <p className="mt-3 text-[#777777]">{t.notFound.desc}</p>
        <Link
          to="/cars"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 bg-[#151515] text-white text-sm font-semibold"
        >
          {t.vehicle.backToInventory}
        </Link>
      </div>
    );
  }

  const description = lang === 'ar' ? vehicle.description_ar : vehicle.description_fr;
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    buildVehicleWhatsAppMessage(vehicle, lang),
  );

  const specs = [
    { icon: Calendar, label: t.vehicle.year, value: String(vehicle.year) },
    { icon: Gauge, label: t.vehicle.mileage, value: formatMileage(vehicle.mileage, lang) },
    { icon: Cpu, label: t.vehicle.engine, value: vehicle.engine || '—' },
    {
      icon: Settings2,
      label: t.vehicle.transmission,
      value: t.vehicle.transmissions[vehicle.transmission],
    },
    { icon: Fuel, label: t.vehicle.fuel, value: t.vehicle.fuels[vehicle.fuel_type] },
    { icon: Palette, label: t.vehicle.color, value: vehicle.color || '—' },
    {
      icon: ShieldCheck,
      label: t.vehicle.condition,
      value: t.vehicle.conditions[vehicle.condition],
    },
    {
      icon: Car,
      label: t.vehicle.availability,
      value: t.vehicle.status[vehicle.availability_status],
    },
    ...(vehicle.horsepower
      ? [{ icon: Zap, label: t.vehicle.horsepower, value: `${vehicle.horsepower} ${t.vehicle.hpUnit}` }]
      : []),
    ...(vehicle.doors
      ? [{ icon: DoorOpen, label: t.vehicle.doors, value: String(vehicle.doors) }]
      : []),
    ...(vehicle.seats
      ? [{ icon: Users, label: t.vehicle.seats, value: String(vehicle.seats) }]
      : []),
  ];

  const prevImage = () => {
    if (images.length <= 1) return;
    setActiveIndex((i) => (i - 1 + images.length) % images.length);
  };

  const nextImage = () => {
    if (images.length <= 1) return;
    setActiveIndex((i) => (i + 1) % images.length);
  };

  return (
    <div className="bg-white">
      {/* Top Breadcrumb Bar */}
      <div className="bg-[#F5F5F5] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4">
          <Link
            to="/cars"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#151515] hover:text-[#D52D27] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            <span>{t.vehicle.backToInventory}</span>
          </Link>

          {vehicle.internal_reference && (
            <span className="text-xs text-[#777777] font-mono">
              {t.vehicle.reference}: {vehicle.internal_reference}
            </span>
          )}
        </div>
      </div>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Gallery Column */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[16/10] bg-[#F5F5F5] border border-neutral-200 overflow-hidden group">
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeImageUrl}
                  src={activeImageUrl}
                  alt={`${vehicle.brand} ${vehicle.model}`}
                  initial={{ opacity: 0.35 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0.35 }}
                  transition={{ duration: 0.25 }}
                  className="w-full h-full object-cover cursor-zoom-in"
                  onClick={() => setLightboxOpen(true)}
                />
              </AnimatePresence>

              {/* Fullscreen Trigger */}
              <button
                type="button"
                onClick={() => setLightboxOpen(true)}
                aria-label={t.vehicle.fullscreen}
                className="absolute top-4 end-4 p-2.5 bg-[#151515]/80 hover:bg-[#151515] text-white transition-colors"
              >
                <Maximize2 className="w-4 h-4" />
              </button>

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevImage}
                    aria-label="Previous image"
                    className="absolute top-1/2 -translate-y-1/2 left-3 p-2.5 bg-white/90 hover:bg-white text-[#151515] shadow-md transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextImage}
                    aria-label="Next image"
                    className="absolute top-1/2 -translate-y-1/2 right-3 p-2.5 bg-white/90 hover:bg-white text-[#151515] shadow-md transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                {images.map((img, idx) => (
                  <button
                    key={img.id || idx}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`aspect-[16/10] border-2 overflow-hidden bg-[#F5F5F5] transition-all ${
                      idx === activeIndex
                        ? 'border-[#D52D27]'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={`${vehicle.model} ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Description */}
            {description && (
              <div className="mt-10 pt-8 border-t border-neutral-200">
                <h2 className="text-xl font-bold text-[#151515] mb-3">{t.vehicle.description}</h2>
                <p className="text-base text-[#777777] leading-relaxed whitespace-pre-line">
                  {description}
                </p>
              </div>
            )}
          </div>

          {/* Info & Specs Column */}
          <div className="lg:col-span-5">
            <div className="border border-neutral-200 bg-white p-6 sm:p-8 sticky top-24">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <AvailabilityBadge status={vehicle.availability_status} />
                {vehicle.is_demo && (
                  <span className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-[#151515] text-white">
                    {t.vehicle.demoBadge}
                  </span>
                )}
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#777777]">
                {vehicle.brand} · {vehicle.year}
              </p>
              <h1 className="mt-1.5 text-3xl sm:text-4xl font-extrabold text-[#151515] tracking-tight">
                {vehicle.model}
              </h1>

              {/* Price Box */}
              <div className="mt-6 p-5 bg-[#F5F5F5] border-s-4 border-[#D52D27]">
                <div className="flex items-baseline gap-3 flex-wrap">
                  <span className="text-2xl sm:text-3xl font-extrabold text-[#151515] tabular-nums">
                    {formatPriceDZD(vehicle.price, lang)}
                  </span>
                  {vehicle.previous_price && vehicle.previous_price > vehicle.price && (
                    <span className="text-sm text-[#777777] line-through tabular-nums">
                      {formatPriceDZD(vehicle.previous_price, lang)}
                    </span>
                  )}
                </div>
                {vehicle.is_negotiable && (
                  <p className="mt-1 text-xs font-semibold text-[#15965A]">
                    {t.vehicle.negotiable}
                  </p>
                )}
              </div>

              {/* WhatsApp Inquiry CTA */}
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-[#15965A] hover:bg-[#117a49] text-white text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-5 h-5" />
                <span>{t.vehicle.whatsappInquiry}</span>
              </a>

              {/* Technical Specs */}
              <div className="mt-8">
                <h2 className="text-sm font-bold uppercase tracking-[0.14em] text-[#151515] pb-3 border-b border-neutral-200">
                  {t.vehicle.specsTitle}
                </h2>
                <dl className="divide-y divide-neutral-100">
                  {specs.map((spec) => {
                    const Icon = spec.icon;
                    return (
                      <div key={spec.label} className="py-3 flex items-center justify-between gap-4">
                        <dt className="flex items-center gap-2.5 text-xs sm:text-sm text-[#777777]">
                          <Icon className="w-4 h-4 text-[#151515] shrink-0" />
                          <span>{spec.label}</span>
                        </dt>
                        <dd className="text-xs sm:text-sm font-bold text-[#151515] text-end tabular-nums">
                          {spec.value}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Vehicles */}
      {related.length > 0 && (
        <section className="bg-[#F5F5F5] py-16 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#151515] mb-8">
              {t.vehicle.relatedTitle}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((item, idx) => (
                <VehicleCard key={item.id} vehicle={item} index={idx} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            aria-label={t.vehicle.closeGallery}
            className="absolute top-5 end-5 p-3 bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-6 h-6" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={prevImage}
                aria-label="Previous"
                className="absolute left-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={nextImage}
                aria-label="Next"
                className="absolute right-4 top-1/2 -translate-y-1/2 p-3 bg-white/10 hover:bg-white/20 text-white transition-colors"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <img
            src={activeImageUrl}
            alt={`${vehicle.brand} ${vehicle.model}`}
            className="max-h-[88vh] max-w-[92vw] object-contain"
          />
        </div>
      )}
    </div>
  );
};
