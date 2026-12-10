-- AUTO CAR DZ — Default Website Settings & Clearly Marked Demo Vehicles
-- Before going live in production, you can delete all demo vehicles with:
--   DELETE FROM public.vehicles WHERE is_demo = true;

-- ============================================================================
-- 1. DEFAULT WEBSITE SETTINGS (Placeholders + Official Facebook URL)
-- ============================================================================
insert into public.website_settings (setting_key, setting_value, is_public) values
  ('showroom_name', 'AUTO CAR DZ', true),
  ('logo_url', '', true),
  ('phone', '+213 000 00 00 00', true),
  ('whatsapp_number', '213000000000', true),
  ('email', 'contact@autocardz-placeholder.dz', true),
  ('address_ar', 'عنوان المعرض (يرجى التعديل من لوحة التحكم)', true),
  ('address_fr', 'Adresse du showroom (à modifier depuis les paramètres)', true),
  ('business_hours_ar', 'السبت - الخميس: 09:00 - 18:30', true),
  ('business_hours_fr', 'Samedi - Jeudi : 09h00 - 18h30', true),
  ('maps_embed_url', '', true),
  ('facebook_url', 'https://www.facebook.com/Autocaralgerie', true),
  ('instagram_url', '', true),
  ('tiktok_url', '', true),
  ('hero_headline_ar', 'سيارتك القادمة تبدأ من هنا.', true),
  ('hero_headline_fr', 'VOTRE PROCHAINE VOITURE COMMENCE ICI.', true),
  ('hero_description_ar', 'اكتشف سيارتك القادمة مع AUTO CAR DZ. بيع، شراء أو تبادل بكل ثقة وشفافية.', true),
  ('hero_description_fr', 'Découvrez votre prochain véhicule avec AUTO CAR DZ. Achetez, vendez ou échangez en toute confiance.', true),
  ('hero_cta_ar', 'استكشف سياراتنا', true),
  ('hero_cta_fr', 'EXPLORER NOS VOITURES', true),
  ('about_description_ar', 'AUTO CAR DZ هو معرض سيارات يقدم خدمات البيع والشراء والتبادل وفق معايير احترافية واضحة. يرجى تحديث هذا النص التعريفي بالمعلومات الرسمية للمعرض من صفحة إعدادات الموقع.', true),
  ('about_description_fr', 'AUTO CAR DZ est un showroom automobile dédié à la vente, l''achat et l''échange de véhicules sélectionnés. Ce texte de présentation peut être personnalisé à tout moment depuis les paramètres du site.', true),
  ('default_language', 'ar', true),
  ('enabled_languages', 'ar,fr', true)
on conflict (setting_key) do nothing;

-- ============================================================================
-- 2. DEMONSTRATION VEHICLES (is_demo = true)
-- ============================================================================
with v1 as (
  insert into public.vehicles (
    brand, model, year, price, previous_price, is_negotiable, mileage, engine,
    fuel_type, transmission, color, horsepower, doors, seats, condition,
    internal_reference, description_ar, description_fr, featured,
    availability_status, publication_status, is_demo
  ) values (
    'Volkswagen', 'Golf 8 R-Line', 2023, 6850000, 7100000, true, 18500, '2.0 TDI 150 ch',
    'diesel', 'automatic', 'Gris Argent / رمادي فضي', 150, 5, 5, 'certified',
    'DEMO-001',
    '[مركبة تجريبية للعرض فقط] فولكسفاغن غولف 8 آر-لاين بحالة ممتازة، علبة سرعة أوتوماتيكية DSG، شاشة رقمية، سقف بانورامي وتجهيزات رياضية كاملة.',
    '[Véhicule de démonstration] Volkswagen Golf 8 R-Line en excellent état, boîte automatique DSG, cockpit numérique, toit panoramique et pack sportif complet.',
    true, 'available', 'published', true
  ) returning id
),
v2 as (
  insert into public.vehicles (
    brand, model, year, price, previous_price, is_negotiable, mileage, engine,
    fuel_type, transmission, color, horsepower, doors, seats, condition,
    internal_reference, description_ar, description_fr, featured,
    availability_status, publication_status, is_demo
  ) values (
    'Range Rover', 'Evoque R-Dynamic', 2024, 14900000, null, false, 9200, '2.0 Ingenium Turbo',
    'essence', 'automatic', 'Blanc Nacré / أبيض لؤلؤي', 200, 5, 5, 'used',
    'DEMO-002',
    '[مركبة تجريبية للعرض فقط] رينج روفر إيفوك آر-ديناميك، مقصورة جلدية فاخرة، دفع رباعي، كاميرا 360 درجة وأنظمة مساعدة متطورة.',
    '[Véhicule de démonstration] Range Rover Evoque R-Dynamic, sellerie cuir haut de gamme, transmission intégrale, caméra 360° et aides à la conduite avancées.',
    true, 'available', 'published', true
  ) returning id
),
v3 as (
  insert into public.vehicles (
    brand, model, year, price, previous_price, is_negotiable, mileage, engine,
    fuel_type, transmission, color, horsepower, doors, seats, condition,
    internal_reference, description_ar, description_fr, featured,
    availability_status, publication_status, is_demo
  ) values (
    'Mercedes-Benz', 'C200 AMG Line', 2023, 13400000, 13900000, true, 14000, '1.5 Turbo EQ Boost',
    'hybrid', 'automatic', 'Noir Obsidienne / أسود', 204, 4, 5, 'certified',
    'DEMO-003',
    '[مركبة تجريبية للعرض فقط] مرسيدس بنز C200 AMG Line هجين خفيف، إضاءة محيطية، نظام MBUX الحديث، مقاعد رياضية وتجهيزات أمان متكاملة.',
    '[Véhicule de démonstration] Mercedes-Benz C200 AMG Line micro-hybride, éclairage d''ambiance, système MBUX nouvelle génération, sièges sport et équipements complets.',
    true, 'reserved', 'published', true
  ) returning id
),
v4 as (
  insert into public.vehicles (
    brand, model, year, price, previous_price, is_negotiable, mileage, engine,
    fuel_type, transmission, color, horsepower, doors, seats, condition,
    internal_reference, description_ar, description_fr, featured,
    availability_status, publication_status, is_demo
  ) values (
    'BMW', 'X3 xDrive20d M Sport', 2024, 15600000, null, false, 6500, '2.0 TwinPower Turbo',
    'diesel', 'automatic', 'Bleu Métallisé / أزرق معدني', 190, 5, 5, 'new',
    'DEMO-004',
    '[مركبة تجريبية للعرض فقط] بي إم دبليو X3 M Sport دفع رباعي، تصميم رياضي عصري، شاشة عرض على الزجاج الأمامي ومقصورة واسعة مريحة.',
    '[Véhicule de démonstration] BMW X3 xDrive20d M Sport, transmission intégrale, affichage tête haute, finitions M et habitacle spacieux.',
    true, 'available', 'published', true
  ) returning id
)
insert into public.vehicle_images (vehicle_id, image_url, is_primary, display_order)
select id, '/assets/images/demo-golf.jpg', true, 0 from v1
union all
select id, '/assets/images/demo-interior.jpg', false, 1 from v1
union all
select id, '/assets/images/demo-evoque.jpg', true, 0 from v2
union all
select id, '/assets/images/demo-interior.jpg', false, 1 from v2
union all
select id, '/assets/images/demo-c200.jpg', true, 0 from v3
union all
select id, '/assets/images/demo-interior.jpg', false, 1 from v3
union all
select id, '/assets/images/demo-x3.jpg', true, 0 from v4
union all
select id, '/assets/images/demo-interior.jpg', false, 1 from v4;
