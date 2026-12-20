export type WineCategory = 'Tinto' | 'Blanco' | 'Rosado' | 'Espumoso';

export interface Wine {
  id: string;
  name: string;
  grape: string;
  year: number;
  price: number;
  // Opcional: si el vino está en oferta, pon aquí el precio de antes.
  // La tarjeta mostrará la etiqueta "Oferta" y el precio tachado.
  originalPrice?: number;
  category: WineCategory;
  image: string;
  description: string;
  aroma: string;
  flavor: string;
  body: string;
  alcohol: string;
  servingTemp: string;
  pairing: string;
  // false = "Agotado": se ve en el catálogo pero no se puede pedir
  available?: boolean;
}
