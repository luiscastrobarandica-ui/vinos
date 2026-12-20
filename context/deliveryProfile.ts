import AsyncStorage from '@react-native-async-storage/async-storage';

// Datos de entrega que el cliente usó en su último pedido.
// Se guardan SOLO en su propio celular (no se envían a ningún servidor).
export interface DeliveryProfile {
  name: string;
  phone: string;
  address: string;
  neighborhood: string;
  payment: string;
}

const PROFILE_KEY = '@cava_nocturna_delivery_v1';

export async function loadDeliveryProfile(): Promise<DeliveryProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<DeliveryProfile>;
    if (!parsed || typeof parsed.name !== 'string') return null;
    return {
      name: parsed.name ?? '',
      phone: parsed.phone ?? '',
      address: parsed.address ?? '',
      neighborhood: parsed.neighborhood ?? '',
      payment: parsed.payment ?? 'efectivo',
    };
  } catch {
    return null;
  }
}

export async function saveDeliveryProfile(profile: DeliveryProfile): Promise<void> {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // si no se puede guardar, el pedido igual se envía
  }
}

export async function clearDeliveryProfile(): Promise<void> {
  try {
    await AsyncStorage.removeItem(PROFILE_KEY);
  } catch {
    // nada que hacer
  }
}
