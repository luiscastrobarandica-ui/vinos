import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

import { SUPABASE_URL, SUPABASE_ANON_KEY } from '@/constants/config';

// Los dos datos de tu proyecto de Supabase están en constants/config.ts
const url = SUPABASE_URL.trim();
const anonKey = SUPABASE_ANON_KEY.trim();

// Mientras no estén puestos, la app sigue usando los vinos de data/wines.ts
export const supabaseConfigured = url.startsWith('https://') && anonKey.length > 20;

export const supabase: SupabaseClient | null = supabaseConfigured
  ? createClient(url, anonKey, {
      auth: {
        storage: AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

// Carpeta de fotos en Supabase (la crea supabase/instalar.sql)
export const STORAGE_BUCKET = 'tienda';
