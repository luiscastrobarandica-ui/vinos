import { Platform, useWindowDimensions } from 'react-native';

// Ancho máximo del contenido en computadora
export const CONTENT_MAX = 1200;

// true cuando la app se abre en una pantalla grande (computadora).
// En el celular siempre es false: ahí se usan las pestañas de abajo.
export function useIsWide() {
  const { width } = useWindowDimensions();
  return Platform.OS === 'web' && width >= 1000;
}
