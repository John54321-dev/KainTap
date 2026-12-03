
import { supabase } from '../supabaseClient';

const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

interface AdminUser {
  email: string;
}

// ADMIN LOGIN
export async function loginAdmin(
  email: string,
  password: string
): Promise<AdminUser> {
  // Step 1: Authenticate using Supabase.
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  const session = data.session;

  if (!session?.access_token) {
    throw new Error('Supabase did not return a valid login session.');
  }

  // Step 2: Save the Supabase access token.
  const token = session.access_token;
  localStorage.setItem('token', token);

  try {
    // Step 3: Verify administrator access.
    const response = await fetch(`${API_URL}/api/admin/me`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.message ||
          'This account is not authorized as an administrator.'
      );
    }

    // Step 4: Return authenticated admin email.
    return {
      email: data.user.email || email,
    };
  } catch (error) {
    // Clear invalid or unauthorized session.
    localStorage.removeItem('token');
    await supabase.auth.signOut();

    throw error;
  }
}

// ADMIN LOGOUT
export async function logoutAdmin(): Promise<void> {
  localStorage.removeItem('token');

  const { error } = await supabase.auth.signOut();

  if (error) {
    throw new Error(error.message);
  }
}
