import React from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSettings } from '@/contexts/SettingsContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';

export const NotFoundPage: React.FC = () => {
  const { t } = useLanguage();
  const { settings } = useSettings();

  useDocumentMeta({
    title: `404 | ${settings.showroom_name}`,
  });

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-20 bg-[#F5F5F5]">
      <div className="max-w-lg text-center">
        <p className="text-7xl sm:text-8xl font-extrabold text-[#D52D27] tracking-tighter">
          {t.notFound.code}
        </p>
        <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#151515]">
          {t.notFound.title}
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#777777]">{t.notFound.desc}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="px-6 py-3.5 bg-[#151515] hover:bg-[#D52D27] text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
          >
            {t.notFound.homeBtn}
          </Link>
          <Link
            to="/cars"
            className="px-6 py-3.5 border border-[#151515] text-[#151515] hover:bg-[#151515] hover:text-white text-xs sm:text-sm font-bold uppercase tracking-wider transition-colors"
          >
            {t.notFound.carsBtn}
          </Link>
        </div>
      </div>
    </div>
  );
};
