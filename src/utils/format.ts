import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { Language, Vehicle } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPriceDZD(price: number, lang: Language): string {
  const formatted = new Intl.NumberFormat(lang === 'ar' ? 'fr-DZ' : 'fr-DZ', {
    maximumFractionDigits: 0,
  }).format(price);
  return lang === 'ar' ? `${formatted} دج` : `${formatted} DZD`;
}

export function formatMileage(mileage: number, lang: Language): string {
  const formatted = new Intl.NumberFormat('fr-DZ').format(mileage);
  return lang === 'ar' ? `${formatted} كم` : `${formatted} km`;
}

export function getPrimaryImage(vehicle: Vehicle): string {
  if (!vehicle.vehicle_images || vehicle.vehicle_images.length === 0) {
    return '/assets/images/hero-showroom.jpg';
  }
  const primary = vehicle.vehicle_images.find((img) => img.is_primary);
  if (primary) return primary.image_url;
  const sorted = [...vehicle.vehicle_images].sort((a, b) => a.display_order - b.display_order);
  return sorted[0].image_url;
}

export function getSortedImages(vehicle: Vehicle) {
  if (!vehicle.vehicle_images) return [];
  return [...vehicle.vehicle_images].sort((a, b) => {
    if (a.is_primary && !b.is_primary) return -1;
    if (!a.is_primary && b.is_primary) return 1;
    return a.display_order - b.display_order;
  });
}

export function buildVehicleSlug(vehicle: Pick<Vehicle, 'id' | 'year' | 'brand' | 'model'>): string {
  const clean = `${vehicle.year}-${vehicle.brand}-${vehicle.model}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  return `${clean}--${vehicle.id}`;
}

export function extractVehicleIdFromSlug(slugOrId: string): string {
  const parts = slugOrId.split('--');
  return parts.length > 1 ? parts[parts.length - 1] : slugOrId;
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/[^0-9]/g, '');
}

export function buildWhatsAppUrl(whatsappNumber: string, message: string): string {
  const digits = sanitizeWhatsappNumber(whatsappNumber);
  const encoded = encodeURIComponent(message);
  if (!digits || /^2130+$/.test(digits)) {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${digits}?text=${encoded}`;
}

export function buildVehicleWhatsAppMessage(vehicle: Vehicle, lang: Language): string {
  const price = formatPriceDZD(vehicle.price, lang);
  if (lang === 'ar') {
    return `السلام عليكم، أستفسر عن السيارة التالية لدى AUTO CAR DZ:\n- العلامة والموديل: ${vehicle.brand} ${vehicle.model}\n- السنة: ${vehicle.year}\n- السعر المعروض: ${price}`;
  }
  return `Bonjour AUTO CAR DZ, je souhaite obtenir plus d'informations concernant le véhicule suivant :\n- Véhicule : ${vehicle.brand} ${vehicle.model}\n- Année : ${vehicle.year}\n- Prix affiché : ${price}`;
}
