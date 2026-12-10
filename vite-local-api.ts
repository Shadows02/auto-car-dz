import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

/**
 * Local development API middleware activated ONLY when Supabase env vars are not configured.
 * Provides real server-side persistence (JSON DB + binary image uploads on disk) and real
 * session-token enforcement so every full-stack flow can be exercised end-to-end before
 * connecting a remote Supabase project.
 */

const DATA_DIR = path.resolve(process.cwd(), '.local-dev-data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const DB_PATH = path.join(DATA_DIR, 'db.json');

const sessions = new Map<string, { id: string; email: string; role: 'admin' }>();

function getLocalAdminCredentials() {
  const email = process.env.LOCAL_ADMIN_EMAIL || 'admin@autocardz.local';
  const password = process.env.LOCAL_ADMIN_PASSWORD || 'AutoCarDZ#2026!';
  return { email, password };
}

function seedInitialData() {
  const now = new Date().toISOString();
  const v1 = crypto.randomUUID();
  const v2 = crypto.randomUUID();
  const v3 = crypto.randomUUID();
  const v4 = crypto.randomUUID();

  return {
    settings: [
      { setting_key: 'showroom_name', setting_value: 'AUTO CAR DZ' },
      { setting_key: 'logo_url', setting_value: '' },
      { setting_key: 'phone', setting_value: '+213 000 00 00 00' },
      { setting_key: 'whatsapp_number', setting_value: '213000000000' },
      { setting_key: 'email', setting_value: 'contact@autocardz-placeholder.dz' },
      { setting_key: 'address_ar', setting_value: 'عنوان المعرض (يرجى التعديل من إعدادات لوحة التحكم)' },
      { setting_key: 'address_fr', setting_value: 'Adresse du showroom (à modifier depuis les paramètres)' },
      { setting_key: 'business_hours_ar', setting_value: 'السبت - الخميس: 09:00 - 18:30' },
      { setting_key: 'business_hours_fr', setting_value: 'Samedi - Jeudi : 09h00 - 18h30' },
      { setting_key: 'maps_embed_url', setting_value: '' },
      { setting_key: 'facebook_url', setting_value: 'https://www.facebook.com/Autocaralgerie' },
      { setting_key: 'instagram_url', setting_value: '' },
      { setting_key: 'tiktok_url', setting_value: '' },
      { setting_key: 'hero_headline_ar', setting_value: 'سيارتك القادمة تبدأ من هنا.' },
      { setting_key: 'hero_headline_fr', setting_value: 'VOTRE PROCHAINE VOITURE COMMENCE ICI.' },
      {
        setting_key: 'hero_description_ar',
        setting_value: 'اكتشف سيارتك القادمة مع AUTO CAR DZ. بيع، شراء أو تبادل بكل ثقة وشفافية.',
      },
      {
        setting_key: 'hero_description_fr',
        setting_value:
          'Découvrez votre prochain véhicule avec AUTO CAR DZ. Achetez, vendez ou échangez en toute confiance.',
      },
      { setting_key: 'hero_cta_ar', setting_value: 'استكشف سياراتنا' },
      { setting_key: 'hero_cta_fr', setting_value: 'EXPLORER NOS VOITURES' },
      {
        setting_key: 'about_description_ar',
        setting_value:
          'AUTO CAR DZ هو معرض سيارات متخصص في البيع والشراء والتبادل وفق معايير واضحة واحترافية. يمكن لصاحب المعرض تعديل هذا النص التعريفي وتحديث بيانات الاتصال والشعار مباشرة من لوحة الإدارة.',
      },
      {
        setting_key: 'about_description_fr',
        setting_value:
          'AUTO CAR DZ est un showroom automobile dédié à la vente, l’achat et l’échange de véhicules sélectionnés. Ce texte de présentation peut être modifié depuis les paramètres du site.',
      },
      { setting_key: 'default_language', setting_value: 'ar' },
      { setting_key: 'enabled_languages', setting_value: 'ar,fr' },
    ],
    vehicles: [
      {
        id: v1,
        brand: 'Volkswagen',
        model: 'Golf 8 R-Line',
        year: 2023,
        price: 6850000,
        previous_price: 7100000,
        is_negotiable: true,
        mileage: 18500,
        engine: '2.0 TDI 150 ch',
        fuel_type: 'diesel',
        transmission: 'automatic',
        color: 'Gris Argent / رمادي فضي',
        horsepower: 150,
        doors: 5,
        seats: 5,
        condition: 'certified',
        internal_reference: 'DEMO-001',
        description_ar:
          '[مركبة تجريبية للعرض فقط] فولكسفاغن غولف 8 آر-لاين بحالة ممتازة، علبة سرعة أوتوماتيكية DSG، شاشة رقمية، سقف بانورامي وتجهيزات رياضية كاملة.',
        description_fr:
          '[Véhicule de démonstration] Volkswagen Golf 8 R-Line en excellent état, boîte automatique DSG, cockpit numérique, toit panoramique et pack sportif complet.',
        featured: true,
        availability_status: 'available',
        publication_status: 'published',
        is_demo: true,
        created_at: now,
        updated_at: now,
      },
      {
        id: v2,
        brand: 'Range Rover',
        model: 'Evoque R-Dynamic',
        year: 2024,
        price: 14900000,
        previous_price: null,
        is_negotiable: false,
        mileage: 9200,
        engine: '2.0 Ingenium Turbo',
        fuel_type: 'essence',
        transmission: 'automatic',
        color: 'Blanc Nacré / أبيض لؤلؤي',
        horsepower: 200,
        doors: 5,
        seats: 5,
        condition: 'used',
        internal_reference: 'DEMO-002',
        description_ar:
          '[مركبة تجريبية للعرض فقط] رينج روفر إيفوك آر-ديناميك، مقصورة جلدية فاخرة، دفع رباعي، كاميرا 360 درجة وأنظمة مساعدة متطورة.',
        description_fr:
          '[Véhicule de démonstration] Range Rover Evoque R-Dynamic, sellerie cuir haut de gamme, transmission intégrale, caméra 360° et aides à la conduite avancées.',
        featured: true,
        availability_status: 'available',
        publication_status: 'published',
        is_demo: true,
        created_at: new Date(Date.now() - 3600_000).toISOString(),
        updated_at: now,
      },
      {
        id: v3,
        brand: 'Mercedes-Benz',
        model: 'C200 AMG Line',
        year: 2023,
        price: 13400000,
        previous_price: 13900000,
        is_negotiable: true,
        mileage: 14000,
        engine: '1.5 Turbo EQ Boost',
        fuel_type: 'hybrid',
        transmission: 'automatic',
        color: 'Noir Obsidienne / أسود',
        horsepower: 204,
        doors: 4,
        seats: 5,
        condition: 'certified',
        internal_reference: 'DEMO-003',
        description_ar:
          '[مركبة تجريبية للعرض فقط] مرسيدس بنز C200 AMG Line هجين خفيف، إضاءة محيطية، نظام MBUX الحديث، مقاعد رياضية وتجهيزات أمان متكاملة.',
        description_fr:
          '[Véhicule de démonstration] Mercedes-Benz C200 AMG Line micro-hybride, éclairage d’ambiance, système MBUX nouvelle génération, sièges sport et équipements complets.',
        featured: true,
        availability_status: 'reserved',
        publication_status: 'published',
        is_demo: true,
        created_at: new Date(Date.now() - 7200_000).toISOString(),
        updated_at: now,
      },
      {
        id: v4,
        brand: 'BMW',
        model: 'X3 xDrive20d M Sport',
        year: 2024,
        price: 15600000,
        previous_price: null,
        is_negotiable: false,
        mileage: 6500,
        engine: '2.0 TwinPower Turbo',
        fuel_type: 'diesel',
        transmission: 'automatic',
        color: 'Bleu Métallisé / أزرق معدني',
        horsepower: 190,
        doors: 5,
        seats: 5,
        condition: 'new',
        internal_reference: 'DEMO-004',
        description_ar:
          '[مركبة تجريبية للعرض فقط] بي إم دبليو X3 M Sport دفع رباعي، تصميم رياضي عصري، شاشة عرض على الزجاج الأمامي ومقصورة واسعة مريحة.',
        description_fr:
          '[Véhicule de démonstration] BMW X3 xDrive20d M Sport, transmission intégrale, affichage tête haute, finitions M et habitacle spacieux.',
        featured: true,
        availability_status: 'available',
        publication_status: 'published',
        is_demo: true,
        created_at: new Date(Date.now() - 10800_000).toISOString(),
        updated_at: now,
      },
    ],
    vehicle_images: [
      { id: crypto.randomUUID(), vehicle_id: v1, image_url: '/assets/images/demo-golf.jpg', is_primary: true, display_order: 0 },
      { id: crypto.randomUUID(), vehicle_id: v1, image_url: '/assets/images/demo-interior.jpg', is_primary: false, display_order: 1 },
      { id: crypto.randomUUID(), vehicle_id: v2, image_url: '/assets/images/demo-evoque.jpg', is_primary: true, display_order: 0 },
      { id: crypto.randomUUID(), vehicle_id: v2, image_url: '/assets/images/demo-interior.jpg', is_primary: false, display_order: 1 },
      { id: crypto.randomUUID(), vehicle_id: v3, image_url: '/assets/images/demo-c200.jpg', is_primary: true, display_order: 0 },
      { id: crypto.randomUUID(), vehicle_id: v3, image_url: '/assets/images/demo-interior.jpg', is_primary: false, display_order: 1 },
      { id: crypto.randomUUID(), vehicle_id: v4, image_url: '/assets/images/demo-x3.jpg', is_primary: true, display_order: 0 },
      { id: crypto.randomUUID(), vehicle_id: v4, image_url: '/assets/images/demo-interior.jpg', is_primary: false, display_order: 1 },
    ],
  };
}

function ensureDb() {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(seedInitialData(), null, 2), 'utf-8');
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
}

function saveDb(db: ReturnType<typeof seedInitialData>) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}

function getAdminFromAuthHeader(req: IncomingMessage) {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  return sessions.get(token) || null;
}

export function localDevApiPlugin(): Plugin {
  const creds = getLocalAdminCredentials();
  console.log(
    `\n[AUTO CAR DZ] Local Dev API ready (fallback when Supabase .env is not set). Admin: ${creds.email} / ${creds.password}\n`,
  );

  return {
    name: 'auto-car-dz-local-api',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';

        // Serve uploaded files from .local-dev-data/uploads/
        if (url.startsWith('/local-uploads/')) {
          const fileName = path.basename(url.split('?')[0]);
          const filePath = path.join(UPLOADS_DIR, fileName);
          if (fs.existsSync(filePath)) {
            const ext = path.extname(fileName).toLowerCase();
            const mime =
              ext === '.webp'
                ? 'image/webp'
                : ext === '.png'
                  ? 'image/png'
                  : 'image/jpeg';
            res.setHeader('Content-Type', mime);
            fs.createReadStream(filePath).pipe(res);
            return;
          }
          res.statusCode = 404;
          res.end('Not Found');
          return;
        }

        if (!url.startsWith('/api/local/')) {
          next();
          return;
        }

        const cleanPath = url.split('?')[0];
        const query = new URLSearchParams(url.includes('?') ? url.split('?')[1] : '');

        try {
          // AUTH
          if (cleanPath === '/api/local/auth/login' && req.method === 'POST') {
            const body = JSON.parse((await readBody(req)) || '{}');
            if (body.email === creds.email && body.password === creds.password) {
              const token = crypto.randomBytes(24).toString('hex');
              const user = { id: 'local-admin-1', email: creds.email, role: 'admin' as const };
              sessions.set(token, user);
              sendJson(res, 200, { token, user });
              return;
            }
            sendJson(res, 401, { error: 'Invalid credentials' });
            return;
          }

          if (cleanPath === '/api/local/auth/session' && req.method === 'GET') {
            const user = getAdminFromAuthHeader(req);
            if (!user) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            sendJson(res, 200, { user });
            return;
          }

          if (cleanPath === '/api/local/auth/logout' && req.method === 'POST') {
            const auth = req.headers.authorization;
            if (auth && auth.startsWith('Bearer ')) {
              sessions.delete(auth.slice(7).trim());
            }
            sendJson(res, 200, { ok: true });
            return;
          }

          // SETTINGS
          if (cleanPath === '/api/local/settings' && req.method === 'GET') {
            const db = ensureDb();
            sendJson(res, 200, db.settings);
            return;
          }

          if (cleanPath === '/api/local/settings' && req.method === 'PUT') {
            const admin = getAdminFromAuthHeader(req);
            if (!admin) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            const db = ensureDb();
            const rows = JSON.parse((await readBody(req)) || '[]') as Array<{
              setting_key: string;
              setting_value: string;
            }>;
            const map = new Map(db.settings.map((s: { setting_key: string; setting_value: string }) => [s.setting_key, s.setting_value]));
            for (const row of rows) {
              map.set(row.setting_key, row.setting_value);
            }
            db.settings = Array.from(map.entries()).map(([setting_key, setting_value]) => ({
              setting_key,
              setting_value,
            }));
            saveDb(db);
            sendJson(res, 200, db.settings);
            return;
          }

          // VEHICLES LIST
          if (cleanPath === '/api/local/vehicles' && req.method === 'GET') {
            const db = ensureDb();
            const includeDrafts = query.get('includeDrafts') === 'true';
            if (includeDrafts) {
              const admin = getAdminFromAuthHeader(req);
              if (!admin) {
                sendJson(res, 401, { error: 'Unauthorized' });
                return;
              }
            }
            const vehicles = db.vehicles
              .filter((v: { publication_status: string }) =>
                includeDrafts ? true : v.publication_status === 'published',
              )
              .map((v: { id: string }) => ({
                ...v,
                vehicle_images: db.vehicle_images
                  .filter((img: { vehicle_id: string }) => img.vehicle_id === v.id)
                  .sort((a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order),
              }));
            sendJson(res, 200, vehicles);
            return;
          }

          // CLEAR DEMO VEHICLES
          if (cleanPath === '/api/local/vehicles/demo' && req.method === 'DELETE') {
            const admin = getAdminFromAuthHeader(req);
            if (!admin) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            const db = ensureDb();
            const demoIds = new Set(
              db.vehicles.filter((v: { is_demo: boolean }) => v.is_demo).map((v: { id: string }) => v.id),
            );
            db.vehicles = db.vehicles.filter((v: { is_demo: boolean }) => !v.is_demo);
            db.vehicle_images = db.vehicle_images.filter(
              (img: { vehicle_id: string }) => !demoIds.has(img.vehicle_id),
            );
            saveDb(db);
            sendJson(res, 200, { deleted: demoIds.size });
            return;
          }

          // SINGLE VEHICLE
          if (cleanPath.startsWith('/api/local/vehicles/') && req.method === 'GET') {
            const id = cleanPath.replace('/api/local/vehicles/', '');
            const db = ensureDb();
            const admin = getAdminFromAuthHeader(req);
            const vehicle = db.vehicles.find((v: { id: string }) => v.id === id);
            if (!vehicle || (vehicle.publication_status !== 'published' && !admin)) {
              sendJson(res, 404, { error: 'Not found' });
              return;
            }
            sendJson(res, 200, {
              ...vehicle,
              vehicle_images: db.vehicle_images
                .filter((img: { vehicle_id: string }) => img.vehicle_id === vehicle.id)
                .sort((a: { display_order: number }, b: { display_order: number }) => a.display_order - b.display_order),
            });
            return;
          }

          // CREATE VEHICLE
          if (cleanPath === '/api/local/vehicles' && req.method === 'POST') {
            const admin = getAdminFromAuthHeader(req);
            if (!admin) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            const db = ensureDb();
            const body = JSON.parse((await readBody(req)) || '{}');
            const now = new Date().toISOString();
            const id = crypto.randomUUID();
            const newVehicle = {
              ...body.vehicle,
              id,
              created_at: now,
              updated_at: now,
            };
            db.vehicles.unshift(newVehicle);
            const imgs = (body.images || []).map(
              (img: { image_url: string; is_primary: boolean; display_order: number; storage_path?: string }, idx: number) => ({
                id: crypto.randomUUID(),
                vehicle_id: id,
                image_url: img.image_url,
                storage_path: img.storage_path || '',
                is_primary: Boolean(img.is_primary),
                display_order: idx,
                created_at: now,
              }),
            );
            db.vehicle_images.push(...imgs);
            saveDb(db);
            sendJson(res, 201, { ...newVehicle, vehicle_images: imgs });
            return;
          }

          // UPDATE VEHICLE
          if (cleanPath.startsWith('/api/local/vehicles/') && req.method === 'PUT') {
            const admin = getAdminFromAuthHeader(req);
            if (!admin) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            const id = cleanPath.replace('/api/local/vehicles/', '');
            const db = ensureDb();
            const idx = db.vehicles.findIndex((v: { id: string }) => v.id === id);
            if (idx === -1) {
              sendJson(res, 404, { error: 'Not found' });
              return;
            }
            const body = JSON.parse((await readBody(req)) || '{}');
            const now = new Date().toISOString();
            db.vehicles[idx] = {
              ...db.vehicles[idx],
              ...body.vehicle,
              id,
              updated_at: now,
            };
            if (Array.isArray(body.images)) {
              db.vehicle_images = db.vehicle_images.filter(
                (img: { vehicle_id: string }) => img.vehicle_id !== id,
              );
              const imgs = body.images.map(
                (img: { image_url: string; is_primary: boolean; display_order: number; storage_path?: string }, order: number) => ({
                  id: crypto.randomUUID(),
                  vehicle_id: id,
                  image_url: img.image_url,
                  storage_path: img.storage_path || '',
                  is_primary: Boolean(img.is_primary),
                  display_order: order,
                  created_at: now,
                }),
              );
              db.vehicle_images.push(...imgs);
            }
            saveDb(db);
            const vehicleImages = db.vehicle_images.filter(
              (img: { vehicle_id: string }) => img.vehicle_id === id,
            );
            sendJson(res, 200, { ...db.vehicles[idx], vehicle_images: vehicleImages });
            return;
          }

          // DELETE VEHICLE
          if (cleanPath.startsWith('/api/local/vehicles/') && req.method === 'DELETE') {
            const admin = getAdminFromAuthHeader(req);
            if (!admin) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            const id = cleanPath.replace('/api/local/vehicles/', '');
            const db = ensureDb();
            db.vehicles = db.vehicles.filter((v: { id: string }) => v.id !== id);
            db.vehicle_images = db.vehicle_images.filter(
              (img: { vehicle_id: string }) => img.vehicle_id !== id,
            );
            saveDb(db);
            sendJson(res, 200, { ok: true });
            return;
          }

          // IMAGE UPLOAD (Base64 data URL -> real file on disk)
          if (cleanPath === '/api/local/upload' && req.method === 'POST') {
            const admin = getAdminFromAuthHeader(req);
            if (!admin) {
              sendJson(res, 401, { error: 'Unauthorized' });
              return;
            }
            const body = JSON.parse((await readBody(req)) || '{}');
            const dataUrl: string = body.dataUrl || '';
            const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
            if (!match) {
              sendJson(res, 400, { error: 'Invalid image payload' });
              return;
            }
            const mime = match[1];
            const ext = mime.includes('webp') ? 'webp' : mime.includes('png') ? 'png' : 'jpg';
            const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
            fs.mkdirSync(UPLOADS_DIR, { recursive: true });
            fs.writeFileSync(path.join(UPLOADS_DIR, filename), Buffer.from(match[2], 'base64'));
            sendJson(res, 200, {
              image_url: `/local-uploads/${filename}`,
              storage_path: filename,
            });
            return;
          }

          sendJson(res, 404, { error: 'Endpoint not found' });
        } catch (err) {
          sendJson(res, 500, { error: err instanceof Error ? err.message : 'Server error' });
        }
      });
    },
  };
}
