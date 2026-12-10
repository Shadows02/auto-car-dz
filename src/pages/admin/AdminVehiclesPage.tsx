import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, ExternalLink, Plus, Search, Star, Trash2 } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { clearDemoVehicles, deleteVehicle, getAdminVehicles } from '@/services/vehicleService';
import type { Vehicle } from '@/types';
import { buildVehicleSlug, formatPriceDZD, getPrimaryImage } from '@/utils/format';
import { AvailabilityBadge, PublicationBadge } from '@/components/StatusBadge';
import { ConfirmDialog } from '@/components/ConfirmDialog';

const PAGE_SIZE = 10;

export const AdminVehiclesPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc'>('newest');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState<Vehicle | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [clearDemoOpen, setClearDemoOpen] = useState(false);

  useDocumentMeta({
    title: `${t.admin.vehiclesPage.title} | AUTO CAR DZ`,
  });

  const loadVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAdminVehicles();
      setVehicles(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadVehicles();
  }, [loadVehicles]);

  const hasDemoVehicles = useMemo(() => vehicles.some((v) => v.is_demo), [vehicles]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = vehicles.filter((v) => {
      if (q && !`${v.brand} ${v.model} ${v.year}`.toLowerCase().includes(q)) return false;
      if (availabilityFilter && v.availability_status !== availabilityFilter) return false;
      return true;
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort(
      (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
    );
  }, [vehicles, search, availabilityFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    setPage(1);
  }, [search, availabilityFilter, sortBy]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteVehicle(deleteTarget.id);
      setVehicles((prev) => prev.filter((v) => v.id !== deleteTarget.id));
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleClearDemo = async () => {
    setDeleting(true);
    try {
      await clearDemoVehicles();
      setVehicles((prev) => prev.filter((v) => !v.is_demo));
      setClearDemoOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151515]">
            {t.admin.vehiclesPage.title}
          </h1>
          <p className="mt-1 text-sm text-[#777777]">{t.admin.vehiclesPage.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasDemoVehicles && (
            <button
              type="button"
              onClick={() => setClearDemoOpen(true)}
              className="px-4 py-2.5 border border-neutral-300 bg-white hover:border-[#D52D27] text-xs font-bold text-[#151515] hover:text-[#D52D27] transition-colors"
            >
              {t.admin.vehiclesPage.clearDemoBtn}
            </button>
          )}
          <Link
            to="/admin/vehicles/new"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#D52D27] hover:bg-[#B5221D] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>{t.admin.vehiclesPage.addBtn}</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-neutral-200 p-4 mb-6 grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <Search className="w-4 h-4 text-[#777777] absolute top-1/2 -translate-y-1/2 start-3.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.admin.vehiclesPage.searchPlaceholder}
            className="w-full ps-10 pe-4 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
          />
        </div>

        <select
          value={availabilityFilter}
          onChange={(e) => setAvailabilityFilter(e.target.value)}
          className="md:col-span-3 px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
        >
          <option value="">{t.admin.vehiclesPage.filterAll}</option>
          <option value="available">{t.vehicle.status.available}</option>
          <option value="reserved">{t.vehicle.status.reserved}</option>
          <option value="sold">{t.vehicle.status.sold}</option>
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc')}
          className="md:col-span-3 px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
        >
          <option value="newest">{t.admin.vehiclesPage.sortNewest}</option>
          <option value="price_asc">{t.admin.vehiclesPage.sortPriceAsc}</option>
          <option value="price_desc">{t.admin.vehiclesPage.sortPriceDesc}</option>
        </select>
      </div>

      {/* List / Table */}
      {loading ? (
        <div className="bg-white border border-neutral-200 h-64 animate-pulse" />
      ) : paginated.length === 0 ? (
        <div className="bg-white border border-neutral-200 p-12 text-center text-[#777777]">
          {t.admin.vehiclesPage.empty}
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden lg:block bg-white border border-neutral-200 overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="bg-[#F5F5F5] border-b border-neutral-200 text-xs font-bold uppercase tracking-wider text-[#777777]">
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.vehicle}</th>
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.year}</th>
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.price}</th>
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.transmission}</th>
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.status}</th>
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.publication}</th>
                  <th className="py-3.5 px-4 text-center">{t.admin.vehiclesPage.columns.featured}</th>
                  <th className="py-3.5 px-4 text-start">{t.admin.vehiclesPage.columns.date}</th>
                  <th className="py-3.5 px-4 text-end">{t.admin.vehiclesPage.columns.actions}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100 text-sm">
                {paginated.map((vehicle) => (
                  <tr key={vehicle.id} className="hover:bg-neutral-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={getPrimaryImage(vehicle)}
                          alt={vehicle.model}
                          className="w-16 h-11 object-cover bg-[#F5F5F5] border border-neutral-200 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-[#151515]">
                            {vehicle.brand} {vehicle.model}
                          </p>
                          {vehicle.is_demo && (
                            <span className="inline-block mt-0.5 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 bg-neutral-200 text-[#151515]">
                              DEMO
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 tabular-nums">{vehicle.year}</td>
                    <td className="py-3.5 px-4 font-bold tabular-nums">
                      {formatPriceDZD(vehicle.price, lang)}
                    </td>
                    <td className="py-3.5 px-4 text-[#777777]">
                      {t.vehicle.transmissions[vehicle.transmission]}
                    </td>
                    <td className="py-3.5 px-4">
                      <AvailabilityBadge status={vehicle.availability_status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <PublicationBadge status={vehicle.publication_status} />
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      {vehicle.featured ? (
                        <Star className="w-4 h-4 text-[#D52D27] fill-[#D52D27] inline" />
                      ) : (
                        <span className="text-neutral-300">—</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#777777] tabular-nums">
                      {new Date(vehicle.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-end gap-2">
                        {vehicle.publication_status === 'published' && (
                          <Link
                            to={`/cars/${buildVehicleSlug(vehicle)}`}
                            target="_blank"
                            title={t.admin.vehiclesPage.viewPublic}
                            className="p-2 border border-neutral-200 text-[#777777] hover:text-[#151515] hover:border-[#151515]"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </Link>
                        )}
                        <Link
                          to={`/admin/vehicles/${vehicle.id}/edit`}
                          title={t.admin.vehiclesPage.edit}
                          className="p-2 border border-neutral-200 text-[#151515] hover:border-[#151515]"
                        >
                          <Edit3 className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(vehicle)}
                          title={t.admin.vehiclesPage.delete}
                          className="p-2 border border-neutral-200 text-[#D52D27] hover:bg-[#D52D27] hover:text-white hover:border-[#D52D27] transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="lg:hidden space-y-4">
            {paginated.map((vehicle) => (
              <div key={vehicle.id} className="bg-white border border-neutral-200 p-4 space-y-3">
                <div className="flex items-center gap-3">
                  <img
                    src={getPrimaryImage(vehicle)}
                    alt={vehicle.model}
                    className="w-20 h-14 object-cover bg-[#F5F5F5] border border-neutral-200 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-[#151515] truncate">
                      {vehicle.brand} {vehicle.model}
                    </p>
                    <p className="text-xs text-[#777777] tabular-nums">
                      {vehicle.year} · {t.vehicle.transmissions[vehicle.transmission]}
                    </p>
                    <p className="text-sm font-extrabold text-[#151515] mt-0.5 tabular-nums">
                      {formatPriceDZD(vehicle.price, lang)}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <AvailabilityBadge status={vehicle.availability_status} />
                  <PublicationBadge status={vehicle.publication_status} />
                  {vehicle.featured && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold bg-[#D52D27]/10 text-[#D52D27]">
                      <Star className="w-3 h-3 fill-[#D52D27]" />
                      {t.vehicle.featuredBadge}
                    </span>
                  )}
                </div>

                <div className="pt-2 border-t border-neutral-100 flex items-center justify-end gap-2">
                  <Link
                    to={`/admin/vehicles/${vehicle.id}/edit`}
                    className="px-3 py-1.5 border border-neutral-300 text-xs font-semibold text-[#151515]"
                  >
                    {t.admin.vehiclesPage.edit}
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(vehicle)}
                    className="px-3 py-1.5 bg-[#D52D27] text-white text-xs font-semibold"
                  >
                    {t.admin.vehiclesPage.delete}
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-center gap-2">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setPage(num)}
                  className={`w-9 h-9 text-xs font-bold border ${
                    num === page
                      ? 'bg-[#151515] text-white border-[#151515]'
                      : 'bg-white text-[#151515] border-neutral-300 hover:border-[#151515]'
                  }`}
                >
                  {num}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {/* Delete Vehicle Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t.admin.vehiclesPage.deleteConfirmTitle}
        description={t.admin.vehiclesPage.deleteConfirmDesc}
        confirmLabel={t.admin.vehiclesPage.confirmDelete}
        cancelLabel={t.admin.vehiclesPage.cancel}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Clear Demo Data Confirmation */}
      <ConfirmDialog
        open={clearDemoOpen}
        title={t.admin.vehiclesPage.clearDemoBtn}
        description={t.admin.vehiclesPage.clearDemoConfirm}
        confirmLabel={t.admin.vehiclesPage.confirmDelete}
        cancelLabel={t.admin.vehiclesPage.cancel}
        loading={deleting}
        onConfirm={handleClearDemo}
        onCancel={() => setClearDemoOpen(false)}
      />
    </div>
  );
};
