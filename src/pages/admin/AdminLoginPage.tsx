import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff, Globe, Lock } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useDocumentMeta } from '@/hooks/useDocumentMeta';
import { isSupabaseConfigured } from '@/lib/supabase';
import { BrandLogo } from '@/components/BrandLogo';

export const AdminLoginPage: React.FC = () => {
  const { admin, login } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useDocumentMeta({
    title: `${t.admin.login.title} | AUTO CAR DZ`,
  });

  useEffect(() => {
    if (admin && admin.role === 'admin') {
      navigate('/admin/vehicles', { replace: true });
    }
  }, [admin, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError(t.admin.login.requiredError);
      return;
    }

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate('/admin/vehicles', { replace: true });
    } catch {
      setError(t.admin.login.invalidError);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-white border border-neutral-200 p-8 sm:p-10 shadow-sm">
        <div className="flex items-center justify-between mb-8">
          <Link to="/">
            <BrandLogo variant="light" size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-neutral-300 text-xs font-bold text-[#151515]"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'FR' : 'AR'}</span>
          </button>
        </div>

        <div className="flex items-center gap-2.5 text-[#D52D27] mb-2">
          <Lock className="w-4 h-4" />
          <span className="text-xs font-bold uppercase tracking-[0.16em]">{t.admin.title}</span>
        </div>

        <h1 className="text-2xl font-extrabold text-[#151515]">{t.admin.login.title}</h1>
        <p className="mt-1.5 text-sm text-[#777777]">{t.admin.login.subtitle}</p>

        {!isSupabaseConfigured && (
          <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs leading-relaxed">
            {t.admin.login.localModeNotice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-5 p-3.5 bg-[#D52D27]/10 border border-[#D52D27]/30 text-[#D52D27] text-xs sm:text-sm flex items-start gap-2.5"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
          <div>
            <label htmlFor="admin-email" className="block text-xs font-bold uppercase tracking-wider text-[#151515] mb-1.5">
              {t.admin.login.email}
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
              dir="ltr"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-bold uppercase tracking-wider text-[#151515] mb-1.5">
              {t.admin.login.password}
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full ps-4 pe-11 py-3 border border-neutral-300 text-sm focus:outline-none focus:border-[#151515]"
                dir="ltr"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-[#777777] hover:text-[#151515]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#D52D27] hover:bg-[#B5221D] text-white text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-60"
          >
            {submitting ? t.admin.login.loggingIn : t.admin.login.submit}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-neutral-100 text-center">
          <Link
            to="/"
            className="text-xs font-semibold text-[#777777] hover:text-[#151515] transition-colors"
          >
            {t.admin.login.backToSite}
          </Link>
        </div>
      </div>
    </div>
  );
};
