import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { getLocalToken } from '@/services/authService';
import { optimizeVehicleImage } from '@/utils/imageOptimizer';

export interface UploadedImageResult {
  image_url: string;
  storage_path: string;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to encode file'));
    reader.readAsDataURL(file);
  });
}

export async function uploadVehicleImage(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<UploadedImageResult> {
  onProgress?.(20);
  const { file: optimized } = await optimizeVehicleImage(file);
  onProgress?.(55);

  if (isSupabaseConfigured && supabase) {
    const ext = optimized.name.split('.').pop() || 'webp';
    const filePath = `vehicles/${Date.now()}-${Math.random().toString(36).slice(2, 9)}.${ext}`;
    const { error } = await supabase.storage
      .from('vehicle-images')
      .upload(filePath, optimized, { cacheControl: '3600', upsert: false });

    if (error) {
      throw new Error(error.message);
    }

    onProgress?.(90);
    const { data } = supabase.storage.from('vehicle-images').getPublicUrl(filePath);
    onProgress?.(100);
    return {
      image_url: data.publicUrl,
      storage_path: filePath,
    };
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');

  const dataUrl = await fileToDataUrl(optimized);
  onProgress?.(75);
  const res = await fetch('/api/local/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });

  if (!res.ok) {
    throw new Error('Failed to upload image');
  }
  onProgress?.(100);
  return (await res.json()) as UploadedImageResult;
}

/**
 * Uploads the official brand logo preserving exact original dimensions, format, and colors.
 */
export async function uploadBrandLogo(file: File): Promise<UploadedImageResult> {
  if (isSupabaseConfigured && supabase) {
    const ext = file.name.split('.').pop() || 'png';
    const filePath = `logo/official-logo-${Date.now()}.${ext}`;
    const { error } = await supabase.storage
      .from('brand-assets')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (error) {
      throw new Error(error.message);
    }

    const { data } = supabase.storage.from('brand-assets').getPublicUrl(filePath);
    return {
      image_url: data.publicUrl,
      storage_path: filePath,
    };
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');

  const dataUrl = await fileToDataUrl(file);
  const res = await fetch('/api/local/upload', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ dataUrl }),
  });
  if (!res.ok) throw new Error('Failed to upload logo');
  return (await res.json()) as UploadedImageResult;
}
