import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminGuard } from '@/components/AdminGuard';
import { HomePage } from '@/pages/HomePage';
import { InventoryPage } from '@/pages/InventoryPage';
import { VehicleDetailPage } from '@/pages/VehicleDetailPage';
import { SellCarPage } from '@/pages/SellCarPage';
import { ExchangePage } from '@/pages/ExchangePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { AdminLoginPage } from '@/pages/admin/AdminLoginPage';
import { AdminVehiclesPage } from '@/pages/admin/AdminVehiclesPage';
import { AdminVehicleFormPage } from '@/pages/admin/AdminVehicleFormPage';
import { AdminSettingsPage } from '@/pages/admin/AdminSettingsPage';

export const App: React.FC = () => {
  return (
    <SettingsProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter basename={import.meta.env.BASE_URL}>
            <Routes>
              {/* Public Showroom Website */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/cars" element={<InventoryPage mode="inventory" />} />
                <Route path="/buy" element={<InventoryPage mode="buy" />} />
                <Route path="/cars/:slug" element={<VehicleDetailPage />} />
                <Route path="/sell" element={<SellCarPage />} />
                <Route path="/exchange" element={<ExchangePage />} />
                <Route path="*" element={<NotFoundPage />} />
              </Route>

              {/* Admin Authentication */}
              <Route path="/admin/login" element={<AdminLoginPage />} />

              {/* Protected Admin Dashboard */}
              <Route element={<AdminGuard />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/vehicles" replace />} />
                  <Route path="vehicles" element={<AdminVehiclesPage />} />
                  <Route path="vehicles/new" element={<AdminVehicleFormPage />} />
                  <Route path="vehicles/:id/edit" element={<AdminVehicleFormPage />} />
                  <Route path="settings" element={<AdminSettingsPage />} />
                </Route>
              </Route>
            </Routes>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </SettingsProvider>
  );
};

export default App;
