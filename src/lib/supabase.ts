import { createClient } from '@supabase/supabase-js';

// НОВЫЙ URL
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
// НОВЫЙ КЛЮЧ
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseKey);