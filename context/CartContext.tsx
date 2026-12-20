import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Wine } from '@/types/wine';
import { useCatalog } from '@/context/CatalogContext';

export interface CartItem {
  wineId: string;
  qty: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  getWine: (wineId: string) => Wine | undefined;
  add: (wine: Wine, qty?: number) => void;
  setQty: (wineId: string, qty: number) => void;
  remove: (wineId: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const CART_KEY = '@cava_nocturna_cart_v1';

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);
  const { getWine: findWine } = useCatalog();

  useEffect(() => {
    AsyncStorage.getItem(CART_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as CartItem[];
          if (Array.isArray(parsed)) {
            setItems(parsed.filter((it) => it.wineId && it.qty > 0));
          }
        }
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(CART_KEY, JSON.stringify(items)).catch(
      () => undefined
    );
  }, [items, loaded]);

  const value = useMemo<CartContextValue>(() => {
    const getWine = findWine;
    const subtotal = items.reduce((acc, it) => {
      const wine = getWine(it.wineId);
      return wine ? acc + wine.price * it.qty : acc;
    }, 0);

    return {
      items,
      count: items.reduce((acc, it) => acc + it.qty, 0),
      subtotal,
      getWine,
      add: (wine, qty = 1) =>
        setItems((prev) => {
          const existing = prev.find((it) => it.wineId === wine.id);
          if (existing) {
            return prev.map((it) =>
              it.wineId === wine.id ? { ...it, qty: it.qty + qty } : it
            );
          }
          return [...prev, { wineId: wine.id, qty }];
        }),
      setQty: (wineId, qty) =>
        setItems((prev) =>
          qty <= 0
            ? prev.filter((it) => it.wineId !== wineId)
            : prev.map((it) => (it.wineId === wineId ? { ...it, qty } : it))
        ),
      remove: (wineId) =>
        setItems((prev) => prev.filter((it) => it.wineId !== wineId)),
      clear: () => setItems([]),
    };
  }, [items, findWine]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}

export function formatCOP(value: number): string {
  return `$${value.toLocaleString('es-CO')}`;
}
