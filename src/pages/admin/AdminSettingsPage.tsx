import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Trash2, Upload } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { uploadBrandLogo } from '@/services/storageService';
import type { Language, WebsiteSettings } from '@/types';
import { BrandLogo } from '@/components/BrandLogo';

export const AdminSettingsPage: React.FC = () => {
  const { t } = useLanguage();
  const { settings, updateSettings } = useSettings();
  const [form, setForm] = useState<WebsiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savedMessage, setSavedMessage] = useState('');
  const [error, setError] = useState('');
  const logoInputRef = useRef<HTMLInputElement>(null);

  useDocumentMeta({
    title: `${t.admin.settingsPage.title} | AUTO CAR DZ`,
  });

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleLogoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingLogo(true);
    setError('');
    try {
      const uploaded = await uploadBrandLogo(files[0]);
      setForm((prev) => ({ ...prev, logo_url: uploaded.image_url }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const toggleEnabledLanguage = (code: Language) => {
    setForm((prev) => {
      const exists = prev.enabled_languages.includes(code);
      if (exists && prev.enabled_languages.length === 1) return prev;
      const next = exists
        ? prev.enabled_languages.filter((l) => l !== code)
        : [...prev.enabled_languages, code];
      const nextDefault = next.includes(prev.default_language) ? prev.default_language : next[0];
      return { ...prev, enabled_languages: next, default_language: nextDefault };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMessage('');
    setError('');
    try {
      await updateSettings(form);
      setSavedMessage(t.admin.settingsPage.savedToast);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#151515]">
          {t.admin.settingsPage.title}
        </h1>
        <p className="mt-1 text-sm text-[#777777]">{t.admin.settingsPage.subtitle}</p>
      </div>

      {savedMessage && (
        <div className="mb-6 p-4 bg-[#15965A]/10 border border-[#15965A]/30 text-[#15965A] flex items-center gap-2.5 text-sm font-medium">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{savedMessage}</span>
        </div>
      )}

      {error && (
        <div className="mb-6 p-4 bg-[#D52D27]/10 border border-[#D52D27]/30 text-[#D52D27] text-sm font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* BRANDING */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.settingsPage.sections.branding}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.showroomName}
              </label>
              <input
                type="text"
                required
                value={form.showroom_name}
                onChange={(e) => setForm({ ...form, showroom_name: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-2">
                {t.admin.settingsPage.fields.logoUpload}
              </label>
              <div className="flex flex-wrap items-center gap-4">
                <div className="p-3 border border-neutral-200 bg-[#F5F5F5]">
                  {form.logo_url ? (
                    <img
                      src={form.logo_url}
                      alt={form.showroom_name}
                      className="h-11 w-auto object-contain"
                    />
                  ) : (
                    <BrandLogo variant="light" size="sm" />
                  )}
                </div>

                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files)}
                />
                <button
                  type="button"
                  disabled={uploadingLogo}
                  onClick={() => logoInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#151515] text-xs font-bold text-[#151515] hover:bg-[#151515] hover:text-white transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  <span>{uploadingLogo ? '...' : t.admin.settingsPage.fields.logoUpload}</span>
                </button>

                {form.logo_url && (
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, logo_url: '' })}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#D52D27] hover:underline"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t.admin.settingsPage.fields.removeLogo}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.settingsPage.sections.contact}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.phone}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.whatsapp}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.whatsapp_number}
                onChange={(e) => setForm({ ...form, whatsapp_number: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.email}
              </label>
              <input
                type="email"
                dir="ltr"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.addressAr}
              </label>
              <input
                type="text"
                dir="rtl"
                value={form.address_ar}
                onChange={(e) => setForm({ ...form, address_ar: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.addressFr}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.address_fr}
                onChange={(e) => setForm({ ...form, address_fr: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.hoursAr}
              </label>
              <input
                type="text"
                dir="rtl"
                value={form.business_hours_ar}
                onChange={(e) => setForm({ ...form, business_hours_ar: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.hoursFr}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.business_hours_fr}
                onChange={(e) => setForm({ ...form, business_hours_fr: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.mapsUrl}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.maps_embed_url}
                onChange={(e) => setForm({ ...form, maps_embed_url: e.target.value })}
                placeholder="https://www.google.com/maps/embed?..."
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>
          </div>
        </section>

        {/* SOCIAL MEDIA */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.settingsPage.sections.social}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.facebook}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.facebook_url}
                onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.instagram}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.instagram_url}
                onChange={(e) => setForm({ ...form, instagram_url: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.tiktok}
              </label>
              <input
                type="url"
                dir="ltr"
                value={form.tiktok_url}
                onChange={(e) => setForm({ ...form, tiktok_url: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>
          </div>
        </section>

        {/* CONTENT */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.settingsPage.sections.content}
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.heroHeadlineAr}
              </label>
              <input
                type="text"
                dir="rtl"
                value={form.hero_headline_ar}
                onChange={(e) => setForm({ ...form, hero_headline_ar: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.heroHeadlineFr}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.hero_headline_fr}
                onChange={(e) => setForm({ ...form, hero_headline_fr: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.heroDescAr}
              </label>
              <textarea
                rows={3}
                dir="rtl"
                value={form.hero_description_ar}
                onChange={(e) => setForm({ ...form, hero_description_ar: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.heroDescFr}
              </label>
              <textarea
                rows={3}
                dir="ltr"
                value={form.hero_description_fr}
                onChange={(e) => setForm({ ...form, hero_description_fr: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.heroCtaAr}
              </label>
              <input
                type="text"
                dir="rtl"
                value={form.hero_cta_ar}
                onChange={(e) => setForm({ ...form, hero_cta_ar: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.heroCtaFr}
              </label>
              <input
                type="text"
                dir="ltr"
                value={form.hero_cta_fr}
                onChange={(e) => setForm({ ...form, hero_cta_fr: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.aboutAr}
              </label>
              <textarea
                rows={4}
                dir="rtl"
                value={form.about_description_ar}
                onChange={(e) => setForm({ ...form, about_description_ar: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.aboutFr}
              </label>
              <textarea
                rows={4}
                dir="ltr"
                value={form.about_description_fr}
                onChange={(e) => setForm({ ...form, about_description_fr: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
            </div>
          </div>
        </section>

        {/* LANGUAGE */}
        <section className="bg-white border border-neutral-200 p-6 sm:p-8">
          <h2 className="text-base font-extrabold uppercase tracking-wider text-[#151515] pb-3 border-b border-neutral-200 mb-6">
            {t.admin.settingsPage.sections.language}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-[#151515] mb-1.5">
                {t.admin.settingsPage.fields.defaultLang}
              </label>
              <select
                value={form.default_language}
                onChange={(e) =>
                  setForm({ ...form, default_language: e.target.value as Language })
                }
                className="w-full px-3.5 py-2.5 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                {form.enabled_languages.includes('ar') && <option value="ar">العربية (AR)</option>}
                {form.enabled_languages.includes('fr') && <option value="fr">Français (FR)</option>}
              </select>
            </div>

            <div>
              <span className="block text-xs font-bold text-[#151515] mb-2">
                {t.admin.settingsPage.fields.enabledLangs}
              </span>
              <div className="flex items-center gap-5 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enabled_languages.includes('ar')}
                    onChange={() => toggleEnabledLanguage('ar')}
                    className="w-4 h-4 accent-[#D52D27]"
                  />
                  <span className="text-sm font-semibold">العربية (AR)</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.enabled_languages.includes('fr')}
                    onChange={() => toggleEnabledLanguage('fr')}
                    className="w-4 h-4 accent-[#D52D27]"
                  />
                  <span className="text-sm font-semibold">Français (FR)</span>
                </label>
              </div>
            </div>
          </div>
        </section>

        <div className="flex justify-end pb-10">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 bg-[#D52D27] hover:bg-[#B5221D] text-white text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
          >
            {saving ? t.admin.settingsPage.saving : t.admin.settingsPage.saveBtn}
          </button>
        </div>
      </form>
    </div>
  );
};
