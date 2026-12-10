import {
  DEFAULT_WEBSITE_SETTINGS,
  objectToSettingsRows,
  settingsRowsToObject,
} from '@/lib/defaultSettings';
import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import { getLocalToken } from '@/services/authService';
import type { WebsiteSettings } from '@/types';

export async function getWebsiteSettings(): Promise<WebsiteSettings> {
  try {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('website_settings')
        .select('setting_key, setting_value');

      if (error || !data || data.length === 0) {
        return DEFAULT_WEBSITE_SETTINGS;
      }
      return settingsRowsToObject(data);
    }

    const res = await fetch('/api/local/settings');
    if (!res.ok) return DEFAULT_WEBSITE_SETTINGS;
    const rows = (await res.json()) as Array<{ setting_key: string; setting_value: string }>;
    return settingsRowsToObject(rows);
  } catch {
    return DEFAULT_WEBSITE_SETTINGS;
  }
}

export async function saveWebsiteSettings(settings: WebsiteSettings): Promise<WebsiteSettings> {
  const rows = objectToSettingsRows(settings);

  if (isSupabaseConfigured && supabase) {
    const payload = rows.map((r) => ({ ...r, is_public: true }));
    const { error } = await supabase
      .from('website_settings')
      .upsert(payload, { onConflict: 'setting_key' });
    if (error) throw new Error(error.message);
    return settings;
  }

  const token = getLocalToken();
  if (!token) throw new Error('Unauthorized');

  const res = await fetch('/api/local/settings', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(rows),
  });
  if (!res.ok) throw new Error('Failed to save settings');
  const updatedRows = (await res.json()) as Array<{ setting_key: string; setting_value: string }>;
  return settingsRowsToObject(updatedRows);
}
