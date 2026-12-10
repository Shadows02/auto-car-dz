import React, { useState } from 'react';
import { CheckCircle2, MessageCircle } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { buildWhatsAppUrl, resolveAssetUrl } from '@/utils/format';

export const SellCarPage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();

  useDocumentMeta({
    title: `${t.nav.sellCar} | ${settings.showroom_name}`,
    description: t.sell.subtitle,
  });

  const [form, setForm] = useState({
    brand: '',
    model: '',
    year: '',
    mileage: '',
    fuel: 'essence',
    transmission: 'automatic',
    condition: 'used',
    expectedPrice: '',
    city: '',
    phone: '',
    notes: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message =
      lang === 'ar'
        ? `السلام عليكم AUTO CAR DZ، أرغب في بيع سيارتي:\n- العلامة: ${form.brand}\n- الموديل: ${form.model}\n- السنة: ${form.year}\n- المسافة: ${form.mileage} كم\n- الوقود: ${form.fuel}\n- علبة السرعة: ${form.transmission}\n- الحالة: ${form.condition}\n- السعر المطلوب: ${form.expectedPrice || 'غير محدد'} دج\n- الولاية: ${form.city}\n- الهاتف: ${form.phone}\n- ملاحظات: ${form.notes || 'لا يوجد'}`
        : `Bonjour AUTO CAR DZ, je souhaite proposer mon véhicule à la vente :\n- Marque : ${form.brand}\n- Modèle : ${form.model}\n- Année : ${form.year}\n- Kilométrage : ${form.mileage} km\n- Carburant : ${form.fuel}\n- Boîte : ${form.transmission}\n- État : ${form.condition}\n- Prix souhaité : ${form.expectedPrice || 'Non précisé'} DZD\n- Wilaya : ${form.city}\n- Téléphone : ${form.phone}\n- Remarques : ${form.notes || 'Aucune'}`;

    const url = buildWhatsAppUrl(settings.whatsapp_number, message);
    window.open(url, '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  const directUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    lang === 'ar'
      ? 'السلام عليكم، أرغب في بيع سيارتي لدى AUTO CAR DZ.'
      : 'Bonjour AUTO CAR DZ, je souhaite vendre ma voiture.',
  );

  return (
    <div className="bg-[#F5F5F5] min-h-screen">
      {/* Hero */}
      <section className="bg-[#151515] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-3">
              <span className="w-5 h-[2px] bg-[#D52D27]" />
              <span>{t.sell.eyebrow}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              {t.sell.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
              {t.sell.subtitle}
            </p>
            <div className="mt-7">
              <a
                href={directUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#15965A] hover:bg-[#117a49] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.sell.directWhatsapp}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="aspect-[16/10] overflow-hidden border border-neutral-800">
              <img
                src={resolveAssetUrl('/assets/images/demo-interior.jpg')}
                alt={t.sell.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Steps + Form */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Steps */}
          <div className="lg:col-span-4 space-y-5">
            <h2 className="text-2xl font-extrabold text-[#151515]">{t.sell.stepsTitle}</h2>
            {t.sell.steps.map((step, idx) => (
              <div key={step.title} className="bg-white border border-neutral-200 p-6">
                <span className="inline-block text-xs font-extrabold text-[#D52D27] mb-2 tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="text-base font-bold text-[#151515]">{step.title}</h3>
                <p className="mt-1.5 text-sm text-[#777777] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="lg:col-span-8 bg-white border border-neutral-200 p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-[#151515]">{t.sell.formTitle}</h2>
            <p className="mt-1.5 text-sm text-[#777777] mb-6">{t.sell.formSubtitle}</p>

            {submitted && (
              <div className="mb-6 p-4 bg-[#15965A]/10 border border-[#15965A]/30 text-[#15965A] flex items-center gap-3 text-sm font-medium">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{t.sell.sentConfirmation}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input
                required
                type="text"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                placeholder={t.sell.fields.brand}
                className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
              <input
                required
                type="text"
                value={form.model}
                onChange={(e) => setForm({ ...form, model: e.target.value })}
                placeholder={t.sell.fields.model}
                className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
              <input
                required
                type="number"
                min={1980}
                max={2030}
                value={form.year}
                onChange={(e) => setForm({ ...form, year: e.target.value })}
                placeholder={t.sell.fields.year}
                className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />
              <input
                required
                type="number"
                min={0}
                value={form.mileage}
                onChange={(e) => setForm({ ...form, mileage: e.target.value })}
                placeholder={t.sell.fields.mileage}
                className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />

              <select
                value={form.fuel}
                onChange={(e) => setForm({ ...form, fuel: e.target.value })}
                aria-label={t.sell.fields.fuel}
                className="px-4 py-3 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="essence">{t.vehicle.fuels.essence}</option>
                <option value="diesel">{t.vehicle.fuels.diesel}</option>
                <option value="hybrid">{t.vehicle.fuels.hybrid}</option>
                <option value="electric">{t.vehicle.fuels.electric}</option>
                <option value="gpl">{t.vehicle.fuels.gpl}</option>
              </select>

              <select
                value={form.transmission}
                onChange={(e) => setForm({ ...form, transmission: e.target.value })}
                aria-label={t.sell.fields.transmission}
                className="px-4 py-3 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
              >
                <option value="automatic">{t.vehicle.transmissions.automatic}</option>
                <option value="manual">{t.vehicle.transmissions.manual}</option>
              </select>

              <input
                type="number"
                min={0}
                value={form.expectedPrice}
                onChange={(e) => setForm({ ...form, expectedPrice: e.target.value })}
                placeholder={t.sell.fields.expectedPrice}
                className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />

              <input
                required
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder={t.sell.fields.city}
                className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />

              <input
                required
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder={t.sell.fields.phone}
                className="sm:col-span-2 px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />

              <textarea
                rows={4}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder={t.sell.fields.notes}
                className="sm:col-span-2 px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              />

              <div className="sm:col-span-2 pt-2">
                <button
                  type="submit"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#D52D27] hover:bg-[#B5221D] text-white text-sm font-bold uppercase tracking-wider transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{t.sell.submitWhatsapp}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
