import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import type { AdminUser } from '@/types';

const LOCAL_TOKEN_KEY = 'autocardz_local_admin_token';

export function getLocalToken(): string | null {
  return sessionStorage.getItem(LOCAL_TOKEN_KEY);
}

export async function signInAdmin(email: string, password: string): Promise<AdminUser> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      throw new Error(error?.message || 'INVALID_CREDENTIALS');
    }

    const { data: profile, error: profileErr } = await supabase
      .from('profiles')
      .select('id, email, role')
      .eq('id', data.user.id)
      .single();

    if (profileErr || !profile || profile.role !== 'admin') {
      await supabase.auth.signOut();
      throw new Error('UNAUTHORIZED_ROLE');
    }

    return profile as AdminUser;
  }

  const res = await fetch('/api/local/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  if (!res.ok) {
    throw new Error('INVALID_CREDENTIALS');
  }

  const data = (await res.json()) as { token: string; user: AdminUser };
  sessionStorage.setItem(LOCAL_TOKEN_KEY, data.token);
  return data.user;
}

export async function signOutAdmin(): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    await supabase.auth.signOut();
    return;
  }

  const token = getLocalToken();
  if (token) {
    await fetch('/api/local/auth/logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    }).catch(() => undefined);
    sessionStorage.removeItem(LOCAL_TOKEN_KEY);
  }
}

export async function getCurrentAdmin(): Promise<AdminUser | null> {
  if (isSupabaseConfigured && supabase) {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) return null;

    const { data: profile } = await supabase
      .from('profiles')
      .select('id, email, role')
      .eq('id', user.id)
      .single();

    if (!profile || profile.role !== 'admin') {
      return null;
    }

    return profile as AdminUser;
  }

  const token = getLocalToken();
  if (!token) return null;

  const res = await fetch('/api/local/auth/session', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    sessionStorage.removeItem(LOCAL_TOKEN_KEY);
    return null;
  }

  const data = (await res.json()) as { user: AdminUser };
  return data.user;
}
