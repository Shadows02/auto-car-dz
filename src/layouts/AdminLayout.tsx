import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Car, Globe, LogOut, Menu, Settings, X } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { BrandLogo } from '@/components/BrandLogo';
import { cn } from '@/utils/format';

export const AdminLayout: React.FC = () => {
  const { logout, admin } = useAuth();
  const { lang, setLang, t } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/admin/login', { replace: true });
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#151515] text-white">
      <div className="p-6 border-b border-neutral-800 flex items-center justify-between">
        <Link to="/" className="block">
          <BrandLogo variant="dark" size="sm" />
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-neutral-400 hover:text-white"
          aria-label={t.nav.close}
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* ONLY THREE ITEMS IN ADMIN SIDEBAR */}
      <nav className="flex-1 px-4 py-6 space-y-2" aria-label="Admin Sidebar">
        <NavLink
          to="/admin/vehicles"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-wider transition-colors',
              isActive
                ? 'bg-[#D52D27] text-white'
                : 'text-neutral-300 hover:bg-neutral-800 hover:text-white',
            )
          }
        >
          <Car className="w-4 h-4 shrink-0" />
          <span>{t.admin.sidebar.vehicles}</span>
        </NavLink>

        <NavLink
          to="/admin/settings"
          onClick={() => setSidebarOpen(false)}
          className={({ isActive }) =>
            cn(
              'flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-wider transition-colors',
              isActive
                ? 'bg-[#D52D27] text-white'
                : 'text-neutral-300 hover:bg-neutral-800 hover:text-white',
            )
          }
        >
          <Settings className="w-4 h-4 shrink-0" />
          <span>{t.admin.sidebar.settings}</span>
        </NavLink>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold tracking-wider text-neutral-300 hover:bg-neutral-800 hover:text-white transition-colors text-start"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>{t.admin.sidebar.logout}</span>
        </button>
      </nav>

      <div className="p-4 border-t border-neutral-800 text-xs text-neutral-400 space-y-2">
        {admin?.email && <p className="truncate">{admin.email}</p>}
        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            className="inline-flex items-center gap-1.5 text-neutral-300 hover:text-white"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{lang === 'ar' ? 'FR' : 'AR'}</span>
          </button>
          <Link to="/" className="text-neutral-400 hover:text-white underline">
            {t.admin.login.backToSite}
          </Link>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Panel */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden bg-white border-b border-neutral-200 px-4 h-16 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 border border-neutral-300 text-[#151515]"
            aria-label={t.nav.menu}
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-bold text-sm text-[#151515]">{t.admin.title}</span>
          <button
            type="button"
            onClick={() => setLang(lang === 'ar' ? 'fr' : 'ar')}
            className="px-2.5 py-1 border border-neutral-300 text-xs font-bold"
          >
            {lang === 'ar' ? 'FR' : 'AR'}
          </button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-10 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
