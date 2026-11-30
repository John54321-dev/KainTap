import { createClient } from '@supabase/supabase-js';

console.log('VITE ENVIRONMENT:', import.meta.env.MODE);
console.log('SUPABASE URL:', import.meta.env.VITE_SUPABASE_URL);
console.log(
  'SUPABASE KEY EXISTS:',
  Boolean(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY)
);

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error(
    `Missing configuration: URL=${Boolean(SUPABASE_URL)}, KEY=${Boolean(SUPABASE_KEY)}`
  );
}

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);