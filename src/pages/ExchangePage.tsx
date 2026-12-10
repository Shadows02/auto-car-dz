import React, { useEffect, useState } from 'react';
import { CheckCircle2, MessageCircle, Repeat } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { getPublishedVehicles } from '@/services/vehicleService';
import type { Vehicle } from '@/types';
import { buildWhatsAppUrl, formatPriceDZD, resolveAssetUrl } from '@/utils/format';

export const ExchangePage: React.FC = () => {
  const { lang, t } = useLanguage();
  const { settings } = useSettings();
  const [inventory, setInventory] = useState<Vehicle[]>([]);
  const [submitted, setSubmitted] = useState(false);

  useDocumentMeta({
    title: `${t.nav.exchange} | ${settings.showroom_name}`,
    description: t.exchange.subtitle,
  });

  useEffect(() => {
    getPublishedVehicles()
      .then((list) => setInventory(list.filter((v) => v.availability_status !== 'sold')))
      .catch(() => setInventory([]));
  }, []);

  const [form, setForm] = useState({
    currentBrand: '',
    currentModel: '',
    currentYear: '',
    currentMileage: '',
    currentCondition: 'used',
    selectedVehicleId: '',
    desiredCustom: '',
    budgetDirection: 'pay_extra',
    additionalBudget: '',
    phone: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = inventory.find((v) => v.id === form.selectedVehicleId);
    const desiredLabel = chosen
      ? `${chosen.brand} ${chosen.model} (${chosen.year}) — ${formatPriceDZD(chosen.price, lang)}`
      : form.desiredCustom || '—';

    const message =
      lang === 'ar'
        ? `السلام عليكم AUTO CAR DZ، أرغب في طلب تبادل سيارة:\n[السيارة الحالية]\n- العلامة والموديل: ${form.currentBrand} ${form.currentModel}\n- السنة: ${form.currentYear}\n- المسافة: ${form.currentMileage} كم\n[السيارة المرغوبة]\n- الاختيار: ${desiredLabel}\n- الميزانية الإضافية: ${form.additionalBudget || '0'} دج\n- الهاتف: ${form.phone}`
        : `Bonjour AUTO CAR DZ, je souhaite faire une demande d'échange :\n[Véhicule actuel]\n- Marque & Modèle : ${form.currentBrand} ${form.currentModel}\n- Année : ${form.currentYear}\n- Kilométrage : ${form.currentMileage} km\n[Véhicule souhaité]\n- Choix : ${desiredLabel}\n- Budget complémentaire : ${form.additionalBudget || '0'} DZD\n- Téléphone : ${form.phone}`;

    window.open(buildWhatsAppUrl(settings.whatsapp_number, message), '_blank', 'noopener,noreferrer');
    setSubmitted(true);
  };

  return (
    <div className="bg-[#F5F5F5] min-h-screen">
      {/* Header */}
      <section className="bg-[#151515] text-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#D52D27] mb-3">
              <span className="w-5 h-[2px] bg-[#D52D27]" />
              <span>{t.exchange.eyebrow}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
              {t.exchange.title}
            </h1>
            <p className="mt-4 text-sm sm:text-base text-neutral-300 leading-relaxed max-w-2xl">
              {t.exchange.subtitle}
            </p>
          </div>
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] overflow-hidden border border-neutral-800">
              <img
                src={resolveAssetUrl('/assets/images/showroom-about.jpg')}
                alt={t.exchange.title}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Explanation */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-2.5">
              <Repeat className="w-5 h-5 text-[#D52D27]" />
              <h2 className="text-2xl font-extrabold text-[#151515]">{t.exchange.howTitle}</h2>
            </div>

            {t.exchange.howPoints.map((pt) => (
              <div key={pt.title} className="bg-white border border-neutral-200 p-6">
                <h3 className="text-base font-bold text-[#151515]">{pt.title}</h3>
                <p className="mt-1.5 text-sm text-[#777777] leading-relaxed">{pt.desc}</p>
              </div>
            ))}
          </div>

          {/* Exchange Form */}
          <div className="lg:col-span-8 bg-white border border-neutral-200 p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-[#151515] mb-6">{t.exchange.formTitle}</h2>

            {submitted && (
              <div className="mb-6 p-4 bg-[#15965A]/10 border border-[#15965A]/30 text-[#15965A] flex items-center gap-3 text-sm font-medium">
                <CheckCircle2 className="w-5 h-5 shrink-0" />
                <span>{t.exchange.sentConfirmation}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Current Vehicle */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#D52D27] pb-2 border-b border-neutral-200 mb-4">
                  {t.exchange.currentSection}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    required
                    type="text"
                    value={form.currentBrand}
                    onChange={(e) => setForm({ ...form, currentBrand: e.target.value })}
                    placeholder={t.sell.fields.brand}
                    className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                  />
                  <input
                    required
                    type="text"
                    value={form.currentModel}
                    onChange={(e) => setForm({ ...form, currentModel: e.target.value })}
                    placeholder={t.sell.fields.model}
                    className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                  />
                  <input
                    required
                    type="number"
                    min={1980}
                    max={2030}
                    value={form.currentYear}
                    onChange={(e) => setForm({ ...form, currentYear: e.target.value })}
                    placeholder={t.sell.fields.year}
                    className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                  />
                  <input
                    required
                    type="number"
                    min={0}
                    value={form.currentMileage}
                    onChange={(e) => setForm({ ...form, currentMileage: e.target.value })}
                    placeholder={t.sell.fields.mileage}
                    className="px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                  />
                </div>
              </div>

              {/* Desired Vehicle & Budget */}
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#15965A] pb-2 border-b border-neutral-200 mb-4">
                  {t.exchange.desiredSection}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <select
                    value={form.selectedVehicleId}
                    onChange={(e) => setForm({ ...form, selectedVehicleId: e.target.value })}
                    className="sm:col-span-2 px-4 py-3 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
                  >
                    <option value="">{t.exchange.selectFromInventory}</option>
                    {inventory.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.brand} {v.model} ({v.year}) — {formatPriceDZD(v.price, lang)}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={form.desiredCustom}
                    onChange={(e) => setForm({ ...form, desiredCustom: e.target.value })}
                    placeholder={t.exchange.customDesiredPlaceholder}
                    className="sm:col-span-2 px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                  />

                  <select
                    value={form.budgetDirection}
                    onChange={(e) => setForm({ ...form, budgetDirection: e.target.value })}
                    aria-label={t.exchange.budgetDirection}
                    className="px-4 py-3 border border-neutral-300 text-sm bg-white focus:outline-none focus:border-[#151515]"
                  >
                    <option value="pay_extra">{t.exchange.budgetPayExtra}</option>
                    <option value="even">{t.exchange.budgetEven}</option>
                    <option value="receive_diff">{t.exchange.budgetReceiveDiff}</option>
                  </select>

                  <input
                    type="number"
                    min={0}
                    value={form.additionalBudget}
                    onChange={(e) => setForm({ ...form, additionalBudget: e.target.value })}
                    placeholder={t.exchange.additionalBudget}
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
                </div>
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#15965A] hover:bg-[#117a49] text-white text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{t.exchange.submitWhatsapp}</span>
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};
