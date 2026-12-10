import type { Language, WebsiteSettings } from '@/types';

export const DEFAULT_WEBSITE_SETTINGS: WebsiteSettings = {
  showroom_name: 'AUTO CAR DZ',
  logo_url: '',
  phone: '+213 000 00 00 00',
  whatsapp_number: '213000000000',
  email: 'contact@autocardz-placeholder.dz',
  address_ar: 'عنوان المعرض (يرجى التعديل من إعدادات لوحة التحكم)',
  address_fr: 'Adresse du showroom (à modifier depuis les paramètres admin)',
  business_hours_ar: 'السبت - الخميس: 09:00 - 18:30',
  business_hours_fr: 'Samedi - Jeudi : 09h00 - 18h30',
  maps_embed_url: '',
  facebook_url: 'https://www.facebook.com/Autocaralgerie',
  instagram_url: '',
  tiktok_url: '',
  hero_headline_ar: 'سيارتك القادمة تبدأ من هنا.',
  hero_headline_fr: 'VOTRE PROCHAINE VOITURE COMMENCE ICI.',
  hero_description_ar: 'اكتشف سيارتك القادمة مع AUTO CAR DZ. بيع، شراء أو تبادل بكل ثقة وشفافية.',
  hero_description_fr:
    'Découvrez votre prochain véhicule avec AUTO CAR DZ. Achetez, vendez ou échangez en toute confiance.',
  hero_cta_ar: 'استكشف سياراتنا',
  hero_cta_fr: 'EXPLORER NOS VOITURES',
  about_description_ar:
    'AUTO CAR DZ هو معرض سيارات متخصص في البيع والشراء والتبادل وفق معايير واضحة واحترافية. يمكن لصاحب المعرض تعديل هذا النص التعريفي وتحديث بيانات الاتصال والشعار مباشرة من لوحة الإدارة.',
  about_description_fr:
    'AUTO CAR DZ est un showroom automobile dédié à la vente, l’achat et l’échange de véhicules sélectionnés. Ce texte de présentation et les coordonnées peuvent être mis à jour à tout moment depuis les paramètres du tableau de bord.',
  default_language: 'ar',
  enabled_languages: ['ar', 'fr'],
};

export function settingsRowsToObject(
  rows: Array<{ setting_key: string; setting_value: string }>,
): WebsiteSettings {
  const map = new Map<string, string>();
  for (const row of rows) {
    map.set(row.setting_key, row.setting_value);
  }

  const enabledRaw = map.get('enabled_languages') ?? 'ar,fr';
  const parsedLangs = enabledRaw
    .split(',')
    .map((s) => s.trim())
    .filter((s): s is Language => s === 'ar' || s === 'fr');

  const defaultLangRaw = map.get('default_language');
  const defaultLanguage: Language =
    defaultLangRaw === 'fr' || defaultLangRaw === 'ar' ? defaultLangRaw : 'ar';

  return {
    showroom_name: map.get('showroom_name') || DEFAULT_WEBSITE_SETTINGS.showroom_name,
    logo_url: map.get('logo_url') ?? DEFAULT_WEBSITE_SETTINGS.logo_url,
    phone: map.get('phone') || DEFAULT_WEBSITE_SETTINGS.phone,
    whatsapp_number: map.get('whatsapp_number') ?? DEFAULT_WEBSITE_SETTINGS.whatsapp_number,
    email: map.get('email') || DEFAULT_WEBSITE_SETTINGS.email,
    address_ar: map.get('address_ar') || DEFAULT_WEBSITE_SETTINGS.address_ar,
    address_fr: map.get('address_fr') || DEFAULT_WEBSITE_SETTINGS.address_fr,
    business_hours_ar: map.get('business_hours_ar') || DEFAULT_WEBSITE_SETTINGS.business_hours_ar,
    business_hours_fr: map.get('business_hours_fr') || DEFAULT_WEBSITE_SETTINGS.business_hours_fr,
    maps_embed_url: map.get('maps_embed_url') ?? DEFAULT_WEBSITE_SETTINGS.maps_embed_url,
    facebook_url: map.get('facebook_url') ?? DEFAULT_WEBSITE_SETTINGS.facebook_url,
    instagram_url: map.get('instagram_url') ?? DEFAULT_WEBSITE_SETTINGS.instagram_url,
    tiktok_url: map.get('tiktok_url') ?? DEFAULT_WEBSITE_SETTINGS.tiktok_url,
    hero_headline_ar: map.get('hero_headline_ar') || DEFAULT_WEBSITE_SETTINGS.hero_headline_ar,
    hero_headline_fr: map.get('hero_headline_fr') || DEFAULT_WEBSITE_SETTINGS.hero_headline_fr,
    hero_description_ar:
      map.get('hero_description_ar') || DEFAULT_WEBSITE_SETTINGS.hero_description_ar,
    hero_description_fr:
      map.get('hero_description_fr') || DEFAULT_WEBSITE_SETTINGS.hero_description_fr,
    hero_cta_ar: map.get('hero_cta_ar') || DEFAULT_WEBSITE_SETTINGS.hero_cta_ar,
    hero_cta_fr: map.get('hero_cta_fr') || DEFAULT_WEBSITE_SETTINGS.hero_cta_fr,
    about_description_ar:
      map.get('about_description_ar') || DEFAULT_WEBSITE_SETTINGS.about_description_ar,
    about_description_fr:
      map.get('about_description_fr') || DEFAULT_WEBSITE_SETTINGS.about_description_fr,
    default_language: defaultLanguage,
    enabled_languages: parsedLangs.length > 0 ? parsedLangs : ['ar', 'fr'],
  };
}

export function objectToSettingsRows(settings: WebsiteSettings) {
  return [
    { setting_key: 'showroom_name', setting_value: settings.showroom_name },
    { setting_key: 'logo_url', setting_value: settings.logo_url },
    { setting_key: 'phone', setting_value: settings.phone },
    { setting_key: 'whatsapp_number', setting_value: settings.whatsapp_number },
    { setting_key: 'email', setting_value: settings.email },
    { setting_key: 'address_ar', setting_value: settings.address_ar },
    { setting_key: 'address_fr', setting_value: settings.address_fr },
    { setting_key: 'business_hours_ar', setting_value: settings.business_hours_ar },
    { setting_key: 'business_hours_fr', setting_value: settings.business_hours_fr },
    { setting_key: 'maps_embed_url', setting_value: settings.maps_embed_url },
    { setting_key: 'facebook_url', setting_value: settings.facebook_url },
    { setting_key: 'instagram_url', setting_value: settings.instagram_url },
    { setting_key: 'tiktok_url', setting_value: settings.tiktok_url },
    { setting_key: 'hero_headline_ar', setting_value: settings.hero_headline_ar },
    { setting_key: 'hero_headline_fr', setting_value: settings.hero_headline_fr },
    { setting_key: 'hero_description_ar', setting_value: settings.hero_description_ar },
    { setting_key: 'hero_description_fr', setting_value: settings.hero_description_fr },
    { setting_key: 'hero_cta_ar', setting_value: settings.hero_cta_ar },
    { setting_key: 'hero_cta_fr', setting_value: settings.hero_cta_fr },
    { setting_key: 'about_description_ar', setting_value: settings.about_description_ar },
    { setting_key: 'about_description_fr', setting_value: settings.about_description_fr },
    { setting_key: 'default_language', setting_value: settings.default_language },
    { setting_key: 'enabled_languages', setting_value: settings.enabled_languages.join(',') },
  ];
}
