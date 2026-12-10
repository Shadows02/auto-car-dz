import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Fuel, Gauge, MessageCircle, Settings2, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import type { Vehicle } from '@/types';
import {
  buildVehicleSlug,
  buildVehicleWhatsAppMessage,
  buildWhatsAppUrl,
  formatMileage,
  formatPriceDZD,
  getPrimaryImage,
} from '@/utils/format';
import { AvailabilityBadge } from './StatusBadge';

interface VehicleCardProps {
  vehicle: Vehicle;
  index?: number;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, index = 0 }) => {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  const detailUrl = `/cars/${buildVehicleSlug(vehicle)}`;
  const primaryImg = getPrimaryImage(vehicle);
  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    buildVehicleWhatsAppMessage(vehicle, lang),
  );

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.24) }}
      className="group bg-white border border-neutral-200 hover:border-[#151515]/40 transition-colors duration-300 flex flex-col overflow-hidden"
    >
      {/* Image */}
      <Link to={detailUrl} className="relative aspect-[16/10] bg-[#F5F5F5] overflow-hidden block">
        <img
          src={primaryImg}
          alt={`${vehicle.brand} ${vehicle.model} ${vehicle.year}`}
          loading="lazy"
          className="w-full h-full object-cover object-center transition-transform duration-700 ease-showroom group-hover:scale-[1.04]"
        />

        {/* Top badges */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
          <AvailabilityBadge status={vehicle.availability_status} overlay />
          <div className="flex items-center gap-1.5">
            {vehicle.is_demo && (
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase bg-[#151515]/85 text-white backdrop-blur-sm">
                {t.vehicle.demoBadge}
              </span>
            )}
          </div>
        </div>
      </Link>

      {/* Body */}
      <div className="p-5 sm:p-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#777777]">
              {vehicle.brand}
            </p>
            <Link to={detailUrl}>
              <h3 className="mt-1 text-lg sm:text-xl font-bold text-[#151515] group-hover:text-[#D52D27] transition-colors">
                {vehicle.model}
              </h3>
            </Link>
          </div>
          <span className="text-xs font-semibold px-2 py-1 bg-[#F5F5F5] text-[#151515] tabular-nums">
            {vehicle.year}
          </span>
        </div>

        {/* Price */}
        <div className="mt-4 pb-4 border-b border-neutral-100 flex items-baseline gap-2.5 flex-wrap">
          <span className="text-xl sm:text-2xl font-extrabold text-[#151515] tabular-nums">
            {formatPriceDZD(vehicle.price, lang)}
          </span>
          {vehicle.previous_price && vehicle.previous_price > vehicle.price && (
            <span className="text-xs text-[#777777] line-through tabular-nums">
              {formatPriceDZD(vehicle.previous_price, lang)}
            </span>
          )}
        </div>

        {/* Specs Grid */}
        <div className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-3 text-xs text-[#777777]">
          <div className="flex items-center gap-2">
            <Gauge className="w-3.5 h-3.5 text-[#151515] shrink-0" />
            <span className="truncate tabular-nums">{formatMileage(vehicle.mileage, lang)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Settings2 className="w-3.5 h-3.5 text-[#151515] shrink-0" />
            <span className="truncate">{t.vehicle.transmissions[vehicle.transmission]}</span>
          </div>
          <div className="flex items-center gap-2">
            <Fuel className="w-3.5 h-3.5 text-[#151515] shrink-0" />
            <span className="truncate">{t.vehicle.fuels[vehicle.fuel_type]}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-[#151515] shrink-0" />
            <span className="truncate">{t.vehicle.conditions[vehicle.condition]}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 pt-4 border-t border-neutral-100 flex items-center gap-2.5 mt-auto">
          <Link
            to={detailUrl}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#151515] text-white text-xs sm:text-sm font-semibold hover:bg-[#D52D27] transition-colors"
          >
            <span>{t.vehicle.viewDetails}</span>
            <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
          </Link>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t.vehicle.whatsappInquiry}
            title={t.vehicle.whatsappInquiry}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 border border-[#15965A]/40 text-[#15965A] hover:bg-[#15965A] hover:text-white text-xs sm:text-sm font-semibold transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden sm:inline">{t.nav.whatsappCta}</span>
          </a>
        </div>
      </div>
    </motion.article>
  );
};
