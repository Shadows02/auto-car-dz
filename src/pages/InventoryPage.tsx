import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { getPublishedVehicles } from '@/services/vehicleService';
import type { Vehicle, VehicleFilters } from '@/types';
import { VehicleCard } from '@/components/VehicleCard';

interface InventoryPageProps {
  mode?: 'inventory' | 'buy';
}

const INITIAL_FILTERS: VehicleFilters = {
  search: '',
  brand: '',
  minPrice: '',
  maxPrice: '',
  year: '',
  fuelType: '',
  transmission: '',
  condition: '',
  sortBy: 'newest',
};

export const InventoryPage: React.FC<InventoryPageProps> = ({ mode = 'inventory' }) => {
  const { t } = useLanguage();
  const { settings } = useSettings();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<VehicleFilters>(INITIAL_FILTERS);
  const [showFiltersMobile, setShowFiltersMobile] = useState(false);

  const pageTitle = mode === 'buy' ? t.inventory.buyTitle : t.inventory.title;
  const pageSubtitle = mode === 'buy' ? t.inventory.buySubtitle : t.inventory.subtitle;
  const pageEyebrow = mode === 'buy' ? t.inventory.buyEyebrow : t.inventory.eyebrow;

  useDocumentMeta({
    title: `${pageTitle} | ${settings.showroom_name}`,
    description: pageSubtitle,
  });

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublishedVehicles()
      .then((list) => {
        if (active) setVehicles(list);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const brands = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.brand))).sort((a, b) => a.localeCompare(b)),
    [vehicles],
  );

  const years = useMemo(
    () => Array.from(new Set(vehicles.map((v) => v.year))).sort((a, b) => b - a),
    [vehicles],
  );

  const filtered = useMemo(() => {
    const q = filters.search.trim().toLowerCase();
    const min = filters.minPrice ? Number(filters.minPrice) : null;
    const max = filters.maxPrice ? Number(filters.maxPrice) : null;

    const list = vehicles.filter((v) => {
      if (q) {
        const hay = `${v.brand} ${v.model} ${v.year}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.brand && v.brand !== filters.brand) return false;
      if (filters.year && v.year !== Number(filters.year)) return false;
      if (filters.fuelType && v.fuel_type !== filters.fuelType) return false;
      if (filters.transmission && v.transmission !== filters.transmission) return false;
      if (filters.condition && v.condition !== filters.condition) return false;
      if (min !== null && !Number.isNaN(min) && v.price < min) return false;
      if (max !== null && !Number.isNaN(max) && v.price > max) return false;
      return true;
    });

    if (filters.sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (filters.sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [vehicles, filters]);

  const hasActiveFilters =
    filters.search !== '' ||
    filters.brand !== '' ||
    filters.minPrice !== '' ||
    filters.maxPrice !== '' ||
    filters.year !== '' ||
    filters.fuelType !== '' ||
    filters.transmission !== '' ||
    filters.condition !== '';

  return (
    <div className="bg-[#F5F5F5] min-h-screen">
      {/* Header */}
      <section className="bg-[#151515] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-3">
            <span className="w-5 h-[2px] bg-[#D52D27]" />
            <span>{pageEyebrow}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            {pageTitle}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-neutral-400 max-w-2xl">{pageSubtitle}</p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        {/* Search & Filter Controls */}
        <div className="bg-white border border-neutral-200 p-4 sm:p-6 mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-stretch lg:items-center justify-between">
            {/* Search */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#777777] absolute top-1/2 -translate-y-1/2 start-3.5" />
              <input
                type="text"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder={t.inventory.searchPlaceholder}
                className="w-full ps-10 pe-4 py-2.5 border border-neutral-300 text-sm text-[#151515] focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Sort */}
              <select
                value={filters.sortBy}
                onChange={(e) =>
                  setFilters((f) => ({
                    ...f,
                    sortBy: e.target.value as VehicleFilters['sortBy'],
                  }))
                }
                aria-label={t.inventory.sortLabel}
                className="px-3.5 py-2.5 border border-neutral-300 text-sm text-[#151515] bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="newest">{t.inventory.sortNewest}</option>
                <option value="price_asc">{t.inventory.sortPriceAsc}</option>
                <option value="price_desc">{t.inventory.sortPriceDesc}</option>
              </select>

              <button
                type="button"
                onClick={() => setShowFiltersMobile((s) => !s)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2.5 border border-neutral-300 text-sm font-semibold text-[#151515]"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>{t.inventory.filtersToggle}</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => setFilters(INITIAL_FILTERS)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#D52D27] hover:bg-[#D52D27]/5 transition-colors"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.inventory.resetFilters}</span>
                </button>
              )}
            </div>
          </div>

          {/* Filter Selects */}
          <div
            className={`${
              showFiltersMobile ? 'grid' : 'hidden lg:grid'
            } grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3 mt-4 pt-4 border-t border-neutral-100`}
          >
            <select
              value={filters.brand}
              onChange={(e) => setFilters((f) => ({ ...f, brand: e.target.value }))}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#151515]"
            >
              <option value="">{t.inventory.allBrands}</option>
              {brands.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={filters.year}
              onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#151515]"
            >
              <option value="">{t.inventory.allYears}</option>
              {years.map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>

            <select
              value={filters.fuelType}
              onChange={(e) => setFilters((f) => ({ ...f, fuelType: e.target.value }))}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#151515]"
            >
              <option value="">{t.inventory.allFuels}</option>
              <option value="essence">{t.vehicle.fuels.essence}</option>
              <option value="diesel">{t.vehicle.fuels.diesel}</option>
              <option value="hybrid">{t.vehicle.fuels.hybrid}</option>
              <option value="electric">{t.vehicle.fuels.electric}</option>
              <option value="gpl">{t.vehicle.fuels.gpl}</option>
            </select>

            <select
              value={filters.transmission}
              onChange={(e) => setFilters((f) => ({ ...f, transmission: e.target.value }))}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#151515]"
            >
              <option value="">{t.inventory.allTransmissions}</option>
              <option value="automatic">{t.vehicle.transmissions.automatic}</option>
              <option value="manual">{t.vehicle.transmissions.manual}</option>
            </select>

            <select
              value={filters.condition}
              onChange={(e) => setFilters((f) => ({ ...f, condition: e.target.value }))}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm bg-white focus:outline-none focus:border-[#151515]"
            >
              <option value="">{t.inventory.allConditions}</option>
              <option value="new">{t.vehicle.conditions.new}</option>
              <option value="used">{t.vehicle.conditions.used}</option>
              <option value="certified">{t.vehicle.conditions.certified}</option>
            </select>

            <input
              type="number"
              min={0}
              value={filters.minPrice}
              onChange={(e) => setFilters((f) => ({ ...f, minPrice: e.target.value }))}
              placeholder={t.inventory.minPrice}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:border-[#151515]"
            />

            <input
              type="number"
              min={0}
              value={filters.maxPrice}
              onChange={(e) => setFilters((f) => ({ ...f, maxPrice: e.target.value }))}
              placeholder={t.inventory.maxPrice}
              className="px-3 py-2 border border-neutral-300 text-xs sm:text-sm focus:outline-none focus:border-[#151515]"
            />
          </div>
        </div>

        {/* Count */}
        <div className="mb-6 flex items-center justify-between text-sm text-[#777777]">
          <span className="font-semibold text-[#151515] tabular-nums">
            {filtered.length} {t.inventory.resultsCount}
          </span>
        </div>

        {/* Results */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="bg-white border border-neutral-200 h-[420px] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-neutral-200 p-12 sm:p-16 text-center">
            <h3 className="text-xl font-bold text-[#151515]">{t.inventory.emptyTitle}</h3>
            <p className="mt-2 text-sm text-[#777777] max-w-md mx-auto">{t.inventory.emptyDesc}</p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => setFilters(INITIAL_FILTERS)}
                className="mt-6 px-6 py-3 bg-[#D52D27] hover:bg-[#B5221D] text-white text-xs font-bold uppercase tracking-wider transition-colors"
              >
                {t.inventory.resetFilters}
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((vehicle, index) => (
              <VehicleCard key={vehicle.id} vehicle={vehicle} index={index} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
