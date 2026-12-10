# AUTO CAR DZ — Premium Automotive Showroom & Admin Dashboard

**Official Slogan:** `VENTE — ACHAT — ÉCHANGE`  
**Official Facebook:** https://www.facebook.com/Autocaralgerie  
**Project Directory:** `D:\AUTO-CAR-DZ`

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS, Framer Motion, Lucide Icons, React Router
- **Backend & Database:** Supabase (PostgreSQL, Row Level Security, Authentication, Storage)
- **Bilingual & Direction:** Arabic (default, full RTL) + French (full LTR)

---

## Project Structure

```text
AUTO-CAR-DZ/
├── public/
│   └── assets/
│       ├── images/        # Showroom & demo vehicle photography
│       └── logo/          # Place official AUTO CAR DZ logo file here (or upload via Admin Settings)
├── src/
│   ├── components/        # BrandLogo, Navbar, Footer, VehicleCard, StatusBadge, ConfirmDialog, AdminGuard
│   ├── contexts/          # AuthContext, LanguageContext, SettingsContext
│   ├── hooks/             # useDocumentMeta
│   ├── i18n/              # Arabic & French dictionaries
│   ├── layouts/           # PublicLayout, AdminLayout
│   ├── lib/               # Supabase client & default settings helpers
│   ├── pages/             # Home, Inventory, VehicleDetail, SellCar, Exchange, NotFound + admin/*
│   ├── services/          # authService, vehicleService, settingsService, storageService
│   ├── styles/            # Tailwind CSS & typography rules
│   ├── types/             # TypeScript domain models
│   └── utils/             # Formatters, WhatsApp URL builders, image optimizer
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql
│       └── 002_seed_settings_and_demo.sql
├── vite-local-api.ts      # Local dev fallback API when Supabase .env is not yet configured
├── .env.example
└── package.json
```

---

## Supabase Setup Guide (Production)

1. **Create a Supabase project** at https://supabase.com.
2. **Run the database migrations** in the Supabase SQL Editor in order:
   - `supabase/migrations/001_initial_schema.sql` (creates `profiles`, `vehicles`, `vehicle_images`, `website_settings`, indexes, RLS policies, and storage buckets `vehicle-images` & `brand-assets`)
   - `supabase/migrations/002_seed_settings_and_demo.sql` (seeds default placeholder settings & clearly tagged demonstration vehicles)
3. **Create your Admin account:**
   - In Supabase Dashboard → **Authentication → Users**, create a user with your email and password.
   - Promote that user to `admin` in the SQL Editor:
     ```sql
     update public.profiles
     set role = 'admin'
     where email = 'your-admin-email@example.com';
     ```
4. **Configure environment variables:**
   - Copy `.env.example` to `.env` inside `D:\AUTO-CAR-DZ\`.
   - Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (never expose `service_role` in frontend code).
5. **Upload your official logo & remove demo data before launch:**
   - Sign in at `/admin/login` → **WEBSITE SETTINGS** to upload the official AUTO CAR DZ logo, update phone/WhatsApp/address/hours, and customize copy.
   - In **VEHICLES**, click **"Clear Demo Vehicles"** (or run `DELETE FROM public.vehicles WHERE is_demo = true;` in SQL Editor) to remove all demonstration listings.

---

## Local Development

```powershell
cd D:\AUTO-CAR-DZ
npm install
npm run dev
```

If `.env` does not contain Supabase credentials yet, the Vite development server activates a local persistence API (`vite-local-api.ts`) so you can test Admin login, CRUD operations, multi-image uploads, and settings synchronization locally before connecting Supabase.
