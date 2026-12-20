import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Wine, WineCategory } from '@/types/wine';
import { WINES as LOCAL_WINES } from '@/data/wines';
import { supabase } from '@/lib/supabase';
import { TRANSFER_ACCOUNTS, TRANSFER_HOLDER } from '@/constants/config';

export interface TransferAccount {
  label: string;
  value: string;
}

export interface StoreSettings {
  qrUrl: string | null; // null = usar la imagen assets/images/qr-pago.png
  transferHolder: string;
  transferAccounts: TransferAccount[];
}

interface CatalogValue {
  wines: Wine[];
  settings: StoreSettings;
  loading: boolean;
  getWine: (id: string) => Wine | undefined;
  refresh: () => Promise<void>;
}

const CACHE_KEY = '@vinolux_catalog_v1';

const DEFAULT_SETTINGS: StoreSettings = {
  qrUrl: null,
  transferHolder: TRANSFER_HOLDER,
  transferAccounts: TRANSFER_ACCOUNTS,
};

// Fila de Supabase → vino de la app
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function rowToWine(r: any): Wine {
  return {
    id: r.id,
    name: r.name,
    grape: r.grape ?? '',
    year: r.year ?? 0,
    price: r.price ?? 0,
    originalPrice: r.original_price ?? undefined,
    category: r.category as WineCategory,
    image: r.image ?? '',
    description: r.description ?? '',
    aroma: r.aroma ?? '',
    flavor: r.flavor ?? '',
    body: r.body ?? '',
    alcohol: r.alcohol ?? '',
    servingTemp: r.serving_temp ?? '',
    pairing: r.pairing ?? '',
    available: r.available ?? true,
  };
}

// Vino de la app → fila de Supabase
export function wineToRow(w: Wine, sort?: number) {
  return {
    id: w.id,
    name: w.name,
    grape: w.grape,
    year: w.year || null,
    price: w.price,
    original_price: w.originalPrice ?? null,
    category: w.category,
    image: w.image,
    description: w.description,
    aroma: w.aroma,
    flavor: w.flavor,
    body: w.body,
    alcohol: w.alcohol,
    serving_temp: w.servingTemp,
    pairing: w.pairing,
    available: w.available ?? true,
    ...(sort !== undefined ? { sort } : {}),
  };
}

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [wines, setWines] = useState<Wine[]>(LOCAL_WINES);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(!!supabase);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    try {
      const [w, s] = await Promise.all([
        supabase.from('wines').select('*').order('sort').order('created_at'),
        supabase.from('store_settings').select('*').eq('id', 1).maybeSingle(),
      ]);
      if (w.error) throw w.error;
      const nextWines = (w.data ?? []).map(rowToWine);
      const nextSettings: StoreSettings = s.data
        ? {
            qrUrl: s.data.qr_url || null,
            transferHolder: s.data.transfer_holder || TRANSFER_HOLDER,
            transferAccounts: Array.isArray(s.data.transfer_accounts)
              ? s.data.transfer_accounts
              : TRANSFER_ACCOUNTS,
          }
        : DEFAULT_SETTINGS;
      setWines(nextWines);
      setSettings(nextSettings);
      AsyncStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ wines: nextWines, settings: nextSettings })
      ).catch(() => undefined);
    } catch {
      // Sin internet: nos quedamos con la última copia guardada
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;
    // 1) Mostramos al instante la copia guardada en el celular
    AsyncStorage.getItem(CACHE_KEY)
      .then((raw) => {
        if (!raw) return;
        const cached = JSON.parse(raw);
        if (Array.isArray(cached?.wines)) setWines(cached.wines);
        if (cached?.settings) setSettings(cached.settings);
      })
      .catch(() => undefined)
      // 2) Luego traemos lo último de internet
      .finally(() => refresh());
  }, [refresh]);

  const value = useMemo<CatalogValue>(
    () => ({
      wines,
      settings,
      loading,
      getWine: (id) => wines.find((w) => w.id === id),
      refresh,
    }),
    [wines, settings, loading, refresh]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog debe usarse dentro de CatalogProvider');
  return ctx;
}
