
import { supabase } from '../supabaseClient';

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

export async function loginAdmin(
  email: string,
  password: string
) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.session) {
    throw new Error(
      error?.message || 'Unable to establish login session.'
    );
  }

  const response = await fetch(`${API_URL}/api/admin/me`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      'Content-Type': 'application/json',
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success) {
    await supabase.auth.signOut();

    throw new Error(
      result.message || 'Administrator access denied.'
    );
  }

  return result.admin;
}

export async function logoutAdmin() {
  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}
