export type Language = 'ar' | 'fr';

export type AvailabilityStatus = 'available' | 'reserved' | 'sold';
export type PublicationStatus = 'published' | 'draft';
export type FuelType = 'essence' | 'diesel' | 'hybrid' | 'electric' | 'gpl';
export type TransmissionType = 'automatic' | 'manual';
export type VehicleCondition = 'new' | 'used' | 'certified';

export interface VehicleImage {
  id: string;
  vehicle_id: string;
  image_url: string;
  storage_path?: string;
  is_primary: boolean;
  display_order: number;
  created_at?: string;
}

export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  previous_price: number | null;
  is_negotiable: boolean;
  mileage: number;
  engine: string;
  fuel_type: FuelType;
  transmission: TransmissionType;
  color: string;
  horsepower: number | null;
  doors: number | null;
  seats: number | null;
  condition: VehicleCondition;
  internal_reference: string;
  description_ar: string;
  description_fr: string;
  featured: boolean;
  availability_status: AvailabilityStatus;
  publication_status: PublicationStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  vehicle_images: VehicleImage[];
}

export interface VehicleFormInput {
  brand: string;
  model: string;
  year: number;
  price: number;
  previous_price: number | null;
  is_negotiable: boolean;
  mileage: number;
  engine: string;
  fuel_type: FuelType;
  transmission: TransmissionType;
  color: string;
  horsepower: number | null;
  doors: number | null;
  seats: number | null;
  condition: VehicleCondition;
  internal_reference: string;
  description_ar: string;
  description_fr: string;
  featured: boolean;
  availability_status: AvailabilityStatus;
  publication_status: PublicationStatus;
  is_demo: boolean;
}

export interface WebsiteSettings {
  showroom_name: string;
  logo_url: string;
  phone: string;
  whatsapp_number: string;
  email: string;
  address_ar: string;
  address_fr: string;
  business_hours_ar: string;
  business_hours_fr: string;
  maps_embed_url: string;
  facebook_url: string;
  instagram_url: string;
  tiktok_url: string;
  hero_headline_ar: string;
  hero_headline_fr: string;
  hero_description_ar: string;
  hero_description_fr: string;
  hero_cta_ar: string;
  hero_cta_fr: string;
  about_description_ar: string;
  about_description_fr: string;
  default_language: Language;
  enabled_languages: Language[];
}

export interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'viewer';
}

export interface VehicleFilters {
  search: string;
  brand: string;
  minPrice: string;
  maxPrice: string;
  year: string;
  fuelType: string;
  transmission: string;
  condition: string;
  sortBy: 'newest' | 'price_asc' | 'price_desc';
}
