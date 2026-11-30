
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Always load the .env beside this file (backend/.env)
dotenv.config({
  path: path.join(__dirname, '.env'),
  override: true,
});

const SUPABASE_URL = process.env.SUPABASE_URL?.trim();
const SUPABASE_SERVICE_KEY =
  process.env.SUPABASE_SERVICE_KEY?.trim();

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  throw new Error('Missing backend Supabase configuration.');
}

let detectedRole = 'Unknown';

try {
  if (SUPABASE_SERVICE_KEY.startsWith('sb_secret_')) {
    detectedRole = 'New Supabase Secret Key';
  } else {
    const payload = JSON.parse(
      Buffer.from(
        SUPABASE_SERVICE_KEY.split('.')[1],
        'base64url'
      ).toString()
    );

    detectedRole = payload.role || 'Unknown';
  }
} catch {
  detectedRole = 'Invalid or unrecognized key format';
}

console.log('========== SUPABASE CONFIG ==========');
console.log('Project URL:', SUPABASE_URL);
console.log('Key type:', detectedRole);
console.log('Key loaded:', Boolean(SUPABASE_SERVICE_KEY));
console.log('=====================================');

const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_SERVICE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export default supabase;
