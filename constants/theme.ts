// Colores y letras de VinoLux en un solo lugar.
// Si quieres cambiar un color de la marca, cámbialo aquí.

export const colors = {
  // Fondo crema y tarjetas
  ground: '#FAF9F6',
  card: '#FFFFFF',
  line: '#EDEBE6',
  lineSoft: '#F1EEE8',

  // Texto
  ink: '#1C1917',
  inkSoft: '#44403C',
  muted: '#78716C',
  faint: '#A8A29E',

  // Marca: rojo vino y dorado
  wine: '#722F37',
  wineDeep: '#3D161B', // fondo del encabezado (el mismo vino, más oscuro)
  wineTint: '#F6ECEA',
  gold: '#C5A059', // dorado para fondos oscuros y adornos
  goldInk: '#86672A', // dorado legible sobre fondo claro
  cream: '#F5EBDD', // texto claro sobre el vino oscuro
  creamMuted: '#D9C7B8',

  // Zonas oscuras (menú de arriba, franja de beneficios, pie de página)
  night: '#171213',
  nightRaised: '#2A2122',
  nightLine: 'rgba(245, 235, 221, 0.12)',

  success: '#15803D',
  danger: '#B91C1C',
  dangerTint: '#FEF2F2',
};

// Bodoni Moda: solo para el nombre, títulos y precios.
// El resto del texto usa la letra del sistema (más fácil de leer).
export const fonts = {
  display: 'BodoniModa_700Bold',
  displaySemi: 'BodoniModa_600SemiBold',
  displayItalic: 'BodoniModa_400Regular_Italic',
};
