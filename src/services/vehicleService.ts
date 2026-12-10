import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { getLocalToken } from '@/services/authService';
import type { Vehicle, VehicleFormInput } from '@/types';

export interface ImagePayload {
  image_url: string;
  storage_path?: string;
  is_primary: boolean;
  display_order: number;
}

function normalizeVehicle(v: Vehicle): Vehicle {
  return {
    ...v,
    price: Number(v.price),
    previous_price: v.previous_price !== null ? Number(v.previous_price) : null,
    vehicle_images: (v.vehicle_images || []).sort((a, b) => a.display_order - b.display_order),
  };
}

export async function getPublishedVehicles(): Promise<Vehicle[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*, vehicle_images(*)')
      .eq('publication_status', 'published')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).map((v) => normalizeVehicle(v as Vehicle));
  }

  const res = await fetch('/api/local/vehicles');
  if (!res.ok) throw new Error('Failed to load vehicles');
  const data = (await res.json()) as Vehicle[];
  return data.map(normalizeVehicle);
}

export async function getFeaturedVehicles(): Promise<Vehicle[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*, vehicle_images(*)')
      .eq('publication_status', 'published')
      .eq('featured', true)
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).map((v) => normalizeVehicle(v as Vehicle));
  }

  const all = await getPublishedVehicles();
  return all.filter((v) => v.featured);
}

export async function getVehicleById(id: string, includeDraft = false): Promise<Vehicle | null> {
  if (isSupabaseConfigured && supabase) {
    let query = supabase.from('vehicles').select('*, vehicle_images(*)').eq('id', id);
    if (!includeDraft) {
      query = query.eq('publication_status', 'published');
    }
    const { data, error } = await query.single();
    if (error || !data) return null;
    return normalizeVehicle(data as Vehicle);
  }

  const headers: Record<string, string> = {};
  if (includeDraft) {
    const token = getLocalToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(`/api/local/vehicles/${encodeURIComponent(id)}`, { headers });
  if (!res.ok) return null;
  const data = (await res.json()) as Vehicle;
  return normalizeVehicle(data);
}

export async function getAdminVehicles(): Promise<Vehicle[]> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('vehicles')
      .select('*, vehicle_images(*)')
      .order('created_at', { ascending: false });

    if (error) throw new Error(error.message);
    return (data || []).map((v) => normalizeVehicle(v as Vehicle));
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');
  const res = await fetch('/api/local/vehicles?includeDrafts=true', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Unauthorized');
  const data = (await res.json()) as Vehicle[];
  return data.map(normalizeVehicle);
}

export async function createVehicle(
  input: VehicleFormInput,
  images: ImagePayload[],
): Promise<Vehicle> {
  if (isSupabaseConfigured && supabase) {
    const { data: created, error } = await supabase
      .from('vehicles')
      .insert(input)
      .select('*')
      .single();

    if (error || !created) {
      throw new Error(error?.message || 'Failed to create vehicle');
    }

    if (images.length > 0) {
      const rows = images.map((img, idx) => ({
        vehicle_id: created.id,
        image_url: img.image_url,
        storage_path: img.storage_path || '',
        is_primary: img.is_primary,
        display_order: idx,
      }));
      const { error: imgError } = await supabase.from('vehicle_images').insert(rows);
      if (imgError) throw new Error(imgError.message);
    }

    const full = await getVehicleById(created.id, true);
    if (!full) throw new Error('Failed to reload created vehicle');
    return full;
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');
  const res = await fetch('/api/local/vehicles', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vehicle: input, images }),
  });
  if (!res.ok) throw new Error('Failed to create vehicle');
  return normalizeVehicle((await res.json()) as Vehicle);
}

export async function updateVehicle(
  id: string,
  input: VehicleFormInput,
  images: ImagePayload[],
): Promise<Vehicle> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('vehicles').update(input).eq('id', id);
    if (error) throw new Error(error.message);

    // Replace vehicle_images list cleanly to sync order, primary flag, additions, and deletions
    const { error: delError } = await supabase
      .from('vehicle_images')
      .delete()
      .eq('vehicle_id', id);
    if (delError) throw new Error(delError.message);

    if (images.length > 0) {
      const rows = images.map((img, idx) => ({
        vehicle_id: id,
        image_url: img.image_url,
        storage_path: img.storage_path || '',
        is_primary: img.is_primary,
        display_order: idx,
      }));
      const { error: imgError } = await supabase.from('vehicle_images').insert(rows);
      if (imgError) throw new Error(imgError.message);
    }

    const full = await getVehicleById(id, true);
    if (!full) throw new Error('Failed to reload vehicle');
    return full;
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');
  const res = await fetch(`/api/local/vehicles/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ vehicle: input, images }),
  });
  if (!res.ok) throw new Error('Failed to update vehicle');
  return normalizeVehicle((await res.json()) as Vehicle);
}

export async function deleteVehicle(id: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { data: imgs } = await supabase
      .from('vehicle_images')
      .select('storage_path')
      .eq('vehicle_id', id);

    const paths = (imgs || [])
      .map((i) => i.storage_path as string)
      .filter((p) => Boolean(p));

    if (paths.length > 0) {
      await supabase.storage.from('vehicle-images').remove(paths);
    }

    const { error } = await supabase.from('vehicles').delete().eq('id', id);
    if (error) throw new Error(error.message);
    return;
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');
  const res = await fetch(`/api/local/vehicles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to delete vehicle');
}

export async function clearDemoVehicles(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('vehicles').delete().eq('is_demo', true);
    if (error) throw new Error(error.message);
    return;
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');
  const res = await fetch('/api/local/vehicles/demo', {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) throw new Error('Failed to clear demo vehicles');
}
