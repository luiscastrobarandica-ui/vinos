import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface OrderHistoryItem {
  wineId: string;
  name: string;
  grape: string;
  year: number;
  qty: number;
  unitPrice: number;
}

export interface OrderRecord {
  id: string;
  createdAt: number;
  customerName: string;
  phone: string;
  address: string;
  neighborhood: string;
  paymentMethod: string;
  notes: string;
  items: OrderHistoryItem[];
  subtotal: number;
  shipping: number;
  total: number;
}

interface OrderHistoryContextValue {
  orders: OrderRecord[];
  addOrder: (order: OrderRecord) => Promise<void>;
  clearOrders: () => Promise<void>;
}

const OrderHistoryContext = createContext<OrderHistoryContextValue | null>(null);

const ORDERS_KEY = '@cava_nocturna_orders_v1';

export function OrderHistoryProvider({ children }: { children: ReactNode }) {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(ORDERS_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as OrderRecord[];
          if (Array.isArray(parsed)) setOrders(parsed);
        }
      })
      .catch(() => undefined)
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(ORDERS_KEY, JSON.stringify(orders)).catch(
      () => undefined
    );
  }, [orders, loaded]);

  const value = useMemo<OrderHistoryContextValue>(
    () => ({
      orders,
      addOrder: async (order) => {
        setOrders((prev) => [order, ...prev]);
      },
      clearOrders: async () => {
        setOrders([]);
      },
    }),
    [orders]
  );

  return (
    <OrderHistoryContext.Provider value={value}>
      {children}
    </OrderHistoryContext.Provider>
  );
}

export function useOrderHistory(): OrderHistoryContextValue {
  const ctx = useContext(OrderHistoryContext);
  if (!ctx)
    throw new Error(
      'useOrderHistory debe usarse dentro de OrderHistoryProvider'
    );
  return ctx;
}
