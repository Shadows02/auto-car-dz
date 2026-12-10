import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ImagePlus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { uploadVehicleImage } from '@/services/storageService';
import { createVehicle, getVehicleById, updateVehicle } from '@/services/vehicleService';
import type {
  AvailabilityStatus,
  FuelType,
  PublicationStatus,
  TransmissionType,
  VehicleCondition,
  VehicleFormInput,
} from '@/types';
import { ConfirmDialog } from '@/components/ConfirmDialog';

interface EditableImage {
  tempId: string;
  image_url: string;
  storage_path?: string;
  is_primary: boolean;
  progress?: number;
  uploading?: boolean;
}

const INITIAL_FORM: VehicleFormInput = {
  brand: '',
  model: '',
  year: new Date().getFullYear(),
  price: 0,
  previous_price: null,
  is_negotiable: false,
  mileage: 0,
  engine: '',
  fuel_type: 'essence',
  transmission: 'automatic',
  color: '',
  horsepower: null,
  doors: 5,
  seats: 5,
  condition: 'used',
  internal_reference: '',
  description_ar: '',
  description_fr: '',
  featured: false,
  availability_status: 'available',
  publication_status: 'published',
  is_demo: false,
};

export const AdminVehicleFormPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState<VehicleFormInput>(INITIAL_FORM);
  const [images, setImages] = useState<EditableImage[]>([]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceInputRef = useRef<HTMLInputElement>(null);
  const [replaceTargetId, setReplaceTargetId] = useState<string | null>(null);

  useDocumentMeta({
    title: `${isEditing ? t.admin.vehicleForm.editTitle : t.admin.vehicleForm.addTitle} | AUTO CAR DZ`,
  });

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getVehicleById(id, true)
      .then((v) => {
        if (!v) {
          navigate('/admin/vehicles', { replace: true });
          return;
        }
        setForm({
          brand: v.brand,
          model: v.model,
          year: v.year,
          price: v.price,
          previous_price: v.previous_price,
          is_negotiable: v.is_negotiable,
          mileage: v.mileage,
          engine: v.engine,
          fuel_type: v.fuel_type,
          transmission: v.transmission,
          color: v.color,
          horsepower: v.horsepower,
          doors: v.doors,
          seats: v.seats,
          condition: v.condition,
          internal_reference: v.internal_reference || '',
          description_ar: v.description_ar || '',
          description_fr: v.description_fr || '',
          featured: v.featured,
          availability_status: v.availability_status,
          publication_status: v.publication_status,
          is_demo: v.is_demo,
        });
        setImages(
          (v.vehicle_images || [])
            .sort((a, b) => a.display_order - b.display_order)
            .map((img) => ({
              tempId: img.id,
              image_url: img.image_url,
              storage_path: img.storage_path,
              is_primary: img.is_primary,
            })),
        );
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setError('');

    for (const file of Array.from(files)) {
      const tempId = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const localPreview = URL.createObjectURL(file);

      setImages((prev) => [
        ...prev,
        {
          tempId,
          image_url: localPreview,
          is_primary: prev.length === 0,
          progress: 10,
          uploading: true,
        },
      ]);

      try {
        const uploaded = await uploadVehicleImage(file, (percent) => {
          setImages((prev) =>
            prev.map((item) => (item.tempId === tempId ? { ...item, progress: percent } : item)),
          );
        });

        setImages((prev) =>
          prev.map((item) =>
            item.tempId === tempId
              ? {
                  ...item,
                  image_url: uploaded.image_url,
                  storage_path: uploaded.storage_path,
                  uploading: false,
                  progress: 100,
                }
              : item,
          ),
        );
      } catch (err) {
        setImages((prev) => prev.filter((item) => item.tempId !== tempId));
        setError(err instanceof Error ? err.message : 'Image upload failed');
      } finally {
        URL.revokeObjectURL(localPreview);
      }
    }
  };

  const handleReplaceFile = async (files: FileList | null) => {
    if (!files || files.length === 0 || !replaceTargetId) return;
    const file = files[0];
    const target = replaceTargetId;
    setReplaceTargetId(null);

    setImages((prev) =>
      prev.map((img) => (img.tempId === target ? { ...img, uploading: true, progress: 15 } : img)),
    );

    try {
      const uploaded = await uploadVehicleImage(file, (percent) => {
        setImages((prev) =>
          prev.map((img) => (img.tempId === target ? { ...img, progress: percent } : img)),
        );
      });
      setImages((prev) =>
        prev.map((img) =>
          img.tempId === target
            ? {
                ...img,
                image_url: uploaded.image_url,
                storage_path: uploaded.storage_path,
                uploading: false,
                progress: 100,
              }
            : img,
        ),
      );
    } catch (err) {
      setImages((prev) =>
        prev.map((img) => (img.tempId === target ? { ...img, uploading: false } : img)),
      );
      setError(err instanceof Error ? err.message : 'Failed to replace image');
    }
  };

  const setPrimaryImage = (tempId: string) => {
    setImages((prev) =>
      prev.map((img) => ({
        ...img,
        is_primary: img.tempId === tempId,
      })),
    );
  };

  const removeImage = (tempId: string) => {
    setImages((prev) => {
      const next = prev.filter((img) => img.tempId !== tempId);
      if (next.length > 0 && !next.some((i) => i.is_primary)) {
        next[0] = { ...next[0], is_primary: true };
      }
      return next;
    });
  };

  const moveImage = (index: number, delta: -1 | 1) => {
    setImages((prev) => {
      const targetIndex = index + delta;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(targetIndex, 0, moved);
      return copy;
    });
  };

  const handleSave = async (overridePubStatus?: PublicationStatus) => {
    setError('');
    if (
      !form.brand.trim() ||
      !form.model.trim() ||
      !form.year ||
      form.price < 0 ||
      form.mileage < 0 ||
      !form.engine.trim() ||
      !form.color.trim()
    ) {
      setError(t.admin.vehicleForm.validationError);
      return;
    }

    if (images.some((img) => img.uploading)) {
      setError(t.admin.vehicleForm.images.uploading);
      return;
    }

    setSaving(true);
    try {
      const payload: VehicleFormInput = {
        ...form,
        brand: form.brand.trim(),
        model: form.model.trim(),
        engine: form.engine.trim(),
        color: form.color.trim(),
        publication_status: overridePubStatus ?? form.publication_status,
      };

      const imagePayload = images.map((img, idx) => ({
        image_url: img.image_url,
        storage_path: img.storage_path || '',
        is_primary: img.is_primary,
        display_order: idx,
      }));

      if (isEditing && id) {
        await updateVehicle(id, payload, imagePayload);
      } else {
        await createVehicle(payload, imagePayload);
      }

      navigate('/admin/vehicles');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save error');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="bg-white border border-neutral-200 h-96 animate-pulse" />;
  }

  return (
    <div>
      <div className="mb-8 flex items-center justify-between gap-4">
        <div>
          <Link
            to="/admin/vehicles"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#777777] hover:text-[#151515] mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
            <span>{t.admin.vehicleForm.back}</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151515]">
            {isEditing ? t.admin.vehicleForm.editTitle : t.admin.vehicleForm.addTitle}
          </h1>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-[#D52D27]/10 border border-[#D52D27]/30 text-[#D52D27] text-sm font-medium">
          {error}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSave();
        }}
        className="space-y-8"
      >
        {/* SECTION 1 — GENERAL INFORMATION */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.vehicleForm.sec1}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.brand}
              </label>
              <input
                required
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.model}
              </label>
              <input
                required
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.year}
              </label>
              <input
                required
                type="number"
                min={1950}
                max={2035}
                value={form.year}
                onChange={(e) => setForm({ ...form, year: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.condition}
              </label>
              <select
                value={form.condition}
                onChange={(e) =>
                  setForm({ ...form, condition: e.target.value as VehicleCondition })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="new">{t.vehicle.conditions.new}</option>
                <option value="used">{t.vehicle.conditions.used}</option>
                <option value="certified">{t.vehicle.conditions.certified}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.internalRef}
              </label>
              <input
                type="text"
                value={form.internal_reference}
                onChange={(e) => setForm({ ...form, internal_reference: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3 grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-bold text-[#151515] mb-1.5">
                  {t.admin.vehicleForm.fields.descriptionAr}
                </label>
                <textarea
                  rows={4}
                  dir="rtl"
                  value={form.description_ar}
                  onChange={(e) => setForm({ ...form, description_ar: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#151515] mb-1.5">
                  {t.admin.vehicleForm.fields.descriptionFr}
                </label>
                <textarea
                  rows={4}
                  dir="ltr"
                  value={form.description_fr}
                  onChange={(e) => setForm({ ...form, description_fr: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2 — PRICING */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.vehicleForm.sec2}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 items-end">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.price}
              </label>
              <input
                required
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.previousPrice}
              </label>
              <input
                type="number"
                min={0}
                value={form.previous_price ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    previous_price: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <label className="flex items-center gap-2.5 py-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.is_negotiable}
                onChange={(e) => setForm({ ...form, is_negotiable: e.target.checked })}
                className="w-4 h-4 accent-[#D52D27]"
              />
              <span className="text-sm font-semibold text-[#151515]">
                {t.admin.vehicleForm.fields.isNegotiable}
              </span>
            </label>
          </div>
        </section>

        {/* SECTION 3 — TECHNICAL SPECIFICATIONS */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.vehicleForm.sec3}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.engine}
              </label>
              <input
                required
                type="text"
                value={form.engine}
                onChange={(e) => setForm({ ...form, engine: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.fuelType}
              </label>
              <select
                value={form.fuel_type}
                onChange={(e) => setForm({ ...form, fuel_type: e.target.value as FuelType })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="essence">{t.vehicle.fuels.essence}</option>
                <option value="diesel">{t.vehicle.fuels.diesel}</option>
                <option value="hybrid">{t.vehicle.fuels.hybrid}</option>
                <option value="electric">{t.vehicle.fuels.electric}</option>
                <option value="gpl">{t.vehicle.fuels.gpl}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.transmission}
              </label>
              <select
                value={form.transmission}
                onChange={(e) =>
                  setForm({ ...form, transmission: e.target.value as TransmissionType })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="automatic">{t.vehicle.transmissions.automatic}</option>
                <option value="manual">{t.vehicle.transmissions.manual}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.mileage}
              </label>
              <input
                required
                type="number"
                min={0}
                value={form.mileage}
                onChange={(e) => setForm({ ...form, mileage: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.color}
              </label>
              <input
                required
                type="text"
                value={form.color}
                onChange={(e) => setForm({ ...form, color: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.horsepower}
              </label>
              <input
                type="number"
                min={0}
                value={form.horsepower ?? ''}
                onChange={(e) =>
                  setForm({
                    ...form,
                    horsepower: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.doors}
              </label>
              <input
                type="number"
                min={2}
                max={6}
                value={form.doors ?? ''}
                onChange={(e) =>
                  setForm({ ...form, doors: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.seats}
              </label>
              <input
                type="number"
                min={1}
                max={12}
                value={form.seats ?? ''}
                onChange={(e) =>
                  setForm({ ...form, seats: e.target.value ? Number(e.target.value) : null })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>
          </div>
        </section>

        {/* SECTION 4 — VEHICLE IMAGES */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.vehicleForm.sec4}
          </h2>

          {/* Drag & Drop Zone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              handleFilesSelected(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed p-8 text-center cursor-pointer transition-colors ${
              dragOver
                ? 'border-[#D52D27] bg-[#D52D27]/5'
                : 'border-neutral-300 bg-[#F5F5F5]/60 hover:border-[#151515]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={(e) => {
                handleFilesSelected(e.target.files);
                e.target.value = '';
              }}
            />
            <input
              ref={replaceInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleReplaceFile(e.target.files);
                e.target.value = '';
              }}
            />
            <Upload className="w-8 h-8 text-[#151515] mx-auto mb-3" />
            <p className="text-sm font-bold text-[#151515]">
              {t.admin.vehicleForm.images.dropText}
            </p>
            <p className="mt-1 text-xs text-[#777777]">
              {t.admin.vehicleForm.images.dropHint}
            </p>
          </div>

          {/* Image Grid */}
          {images.length > 0 && (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {images.map((img, idx) => (
                <div
                  key={img.tempId}
                  className={`border bg-white overflow-hidden flex flex-col ${
                    img.is_primary ? 'border-[#15965A] ring-1 ring-[#15965A]' : 'border-neutral-200'
                  }`}
                >
                  <div className="relative aspect-[16/10] bg-[#F5F5F5]">
                    <img
                      src={img.image_url}
                      alt={`Vehicle ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                    {img.is_primary && (
                      <span className="absolute top-2 start-2 px-2 py-0.5 bg-[#15965A] text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {t.admin.vehicleForm.images.primaryBadge}
                      </span>
                    )}
                    {img.uploading && (
                      <div className="absolute inset-0 bg-black/60 flex flex-col items-center justify-center p-3 text-white">
                        <span className="text-xs font-semibold mb-2">
                          {t.admin.vehicleForm.images.uploading}
                        </span>
                        <div className="w-full bg-white/20 h-1.5">
                          <div
                            className="bg-[#15965A] h-1.5 transition-all"
                            style={{ width: `${img.progress || 30}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="p-2.5 flex flex-wrap items-center justify-between gap-1.5 text-xs bg-white">
                    {!img.is_primary && (
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(img.tempId)}
                        className="inline-flex items-center gap-1 px-2 py-1 border border-neutral-200 hover:border-[#15965A] text-[#151515]"
                        title={t.admin.vehicleForm.images.setPrimary}
                      >
                        <Star className="w-3 h-3" />
                        <span>{t.admin.vehicleForm.images.setPrimary}</span>
                      </button>
                    )}

                    <div className="flex items-center gap-1 ms-auto">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveImage(idx, -1)}
                        title={t.admin.vehicleForm.images.moveLeft}
                        className="p-1.5 border border-neutral-200 disabled:opacity-30 hover:border-[#151515]"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === images.length - 1}
                        onClick={() => moveImage(idx, 1)}
                        title={t.admin.vehicleForm.images.moveRight}
                        className="p-1.5 border border-neutral-200 disabled:opacity-30 hover:border-[#151515]"
                      >
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setReplaceTargetId(img.tempId);
                          replaceInputRef.current?.click();
                        }}
                        title={t.admin.vehicleForm.images.replace}
                        className="p-1.5 border border-neutral-200 hover:border-[#151515]"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(img.tempId)}
                        title={t.admin.vehicleForm.images.remove}
                        className="p-1.5 border border-neutral-200 text-[#D52D27] hover:bg-[#D52D27] hover:text-white"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-[16/10] border border-dashed border-neutral-300 flex flex-col items-center justify-center gap-2 text-[#777777] hover:text-[#151515] hover:border-[#151515] transition-colors"
              >
                <ImagePlus className="w-6 h-6" />
                <span className="text-xs font-semibold">+</span>
              </button>
            </div>
          )}
        </section>

        {/* SECTION 5 — DISPLAY SETTINGS */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.vehicleForm.sec5}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-center">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.availability}
              </label>
              <select
                value={form.availability_status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    availability_status: e.target.value as AvailabilityStatus,
                  })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="available">{t.vehicle.status.available}</option>
                <option value="reserved">{t.vehicle.status.reserved}</option>
                <option value="sold">{t.vehicle.status.sold}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.vehicleForm.fields.publication}
              </label>
              <select
                value={form.publication_status}
                onChange={(e) =>
                  setForm({
                    ...form,
                    publication_status: e.target.value as PublicationStatus,
                  })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="published">{t.vehicle.publication.published}</option>
                <option value="draft">{t.vehicle.publication.draft}</option>
              </select>
            </div>

            <label className="flex items-center gap-2.5 cursor-pointer pt-5 select-none">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="w-4 h-4 accent-[#D52D27]"
              />
              <span className="text-sm font-semibold text-[#151515]">
                {t.admin.vehicleForm.fields.featured}
              </span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer pt-5 select-none">
              <input
                type="checkbox"
                checked={form.is_demo}
                onChange={(e) => setForm({ ...form, is_demo: e.target.checked })}
                className="w-4 h-4 accent-[#151515]"
              />
              <span className="text-sm font-semibold text-[#777777]">
                {t.admin.vehicleForm.fields.isDemo}
              </span>
            </label>
          </div>
        </section>

        {/* FORM ACTIONS */}
        <div className="flex flex-wrap items-center justify-end gap-3 pb-10">
          <button
            type="button"
            disabled={saving}
            onClick={() => setCancelConfirmOpen(true)}
            className="px-6 py-3.5 border border-neutral-300 bg-white text-sm font-bold text-[#151515] hover:bg-neutral-100"
          >
            {t.admin.vehicleForm.actions.cancel}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave('draft')}
            className="px-6 py-3.5 border border-[#151515] bg-white text-sm font-bold text-[#151515] hover:bg-[#151515] hover:text-white transition-colors"
          >
            {t.admin.vehicleForm.actions.saveDraft}
          </button>

          {isEditing ? (
            <button
              type="submit"
              disabled={saving}
              className="px-7 py-3.5 bg-[#D52D27] hover:bg-[#B5221D] text-white text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              {saving ? t.admin.vehicleForm.actions.saving : t.admin.vehicleForm.actions.update}
            </button>
          ) : (
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave('published')}
              className="px-7 py-3.5 bg-[#D52D27] hover:bg-[#B5221D] text-white text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
            >
              {saving ? t.admin.vehicleForm.actions.saving : t.admin.vehicleForm.actions.publish}
            </button>
          )}
        </div>
      </form>

      <ConfirmDialog
        open={cancelConfirmOpen}
        title={t.admin.vehicleForm.actions.cancel}
        description={t.admin.vehicleForm.back}
        confirmLabel={t.admin.vehicleForm.actions.cancel}
        cancelLabel={t.admin.vehiclesPage.cancel}
        danger={false}
        onConfirm={() => navigate('/admin/vehicles')}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </div>
  );
};
