// ─── Datos de la tienda ─────────────────────────────────────────────
// Cambia aquí el nombre, el lema y los valores del domicilio.

// Nombre y lema de la tienda
export const BRAND_NAME = 'VinoLux';
export const BRAND_TAGLINE = 'Descubre el arte de brindar';

// Número de WhatsApp de la tienda — cámbialo por el número real
export const WHATSAPP_NUMBER = '573000000000';

// Envío gratis a partir de este monto (COP)
export const FREE_SHIPPING_THRESHOLD = 250000;

// Costo de domicilio (COP)
export const DELIVERY_FEE = 12000;

// ─── Supabase (catálogo en internet) ────────────────────────────────
// Supabase → Project Settings → API. Pega la "Project URL" y la clave
// "anon public" (esa se puede compartir). NUNCA pongas la "service_role".
// Mientras estén vacías, la app usa los vinos de data/wines.ts.
export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

// ─── Pago por Nequi / Transferencia ─────────────────────────────────
// Estos son los datos de respaldo. Cuando Supabase esté conectado, se
// cambian desde "Administrar tienda" en la app.
export const TRANSFER_ACCOUNTS = [
  { label: 'Número Nequi', value: '3000000000' },
  { label: 'Llave Bre-B', value: '@vinolux' },
];

// A nombre de quién está la cuenta (para que el cliente confirme)
export const TRANSFER_HOLDER = 'VinoLux';

// El código QR de pago es la imagen assets/images/qr-pago.png
// Reemplaza ese archivo por el QR real (mismo nombre) y listo.
