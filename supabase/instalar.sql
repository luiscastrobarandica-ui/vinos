-- ═══════════════════════════════════════════════════════════════════
--  VinoLux · Instalación de la base de datos en Supabase
--  Cómo usarlo: Supabase → SQL Editor → New query → pega TODO este
--  archivo → Run. Solo se corre una vez.
--
--  ANTES de correrlo cambia el correo de la línea marcada con  <<<
--  por el correo con el que vas a entrar a "Administrar tienda".
-- ═══════════════════════════════════════════════════════════════════

-- 1) Quién puede administrar la tienda ───────────────────────────────
create table if not exists public.admins (
  email text primary key
);

insert into public.admins (email)
values ('TU_CORREO@ejemplo.com')   -- <<< cambia esto por tu correo
on conflict do nothing;

alter table public.admins enable row level security;
-- (sin políticas: nadie puede leer ni cambiar esta tabla desde la app)

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;

-- 2) Vinos ──────────────────────────────────────────────────────────
create table if not exists public.wines (
  id text primary key,
  name text not null,
  grape text not null default '',
  year int,
  price int not null check (price >= 0),
  original_price int,
  category text not null check (category in ('Tinto','Blanco','Rosado','Espumoso')),
  image text not null default '',
  description text not null default '',
  aroma text not null default '',
  flavor text not null default '',
  body text not null default '',
  alcohol text not null default '',
  serving_temp text not null default '',
  pairing text not null default '',
  available boolean not null default true,
  sort int not null default 0,
  created_at timestamptz not null default now()
);

alter table public.wines enable row level security;

drop policy if exists "Todos ven los vinos" on public.wines;
create policy "Todos ven los vinos" on public.wines
  for select using (true);

drop policy if exists "Solo admin cambia vinos" on public.wines;
create policy "Solo admin cambia vinos" on public.wines
  for all using (public.is_admin()) with check (public.is_admin());

-- 3) Datos de pago (QR, Nequi, llave) ───────────────────────────────
create table if not exists public.store_settings (
  id int primary key default 1 check (id = 1),
  qr_url text,
  transfer_holder text not null default 'VinoLux',
  transfer_accounts jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id, transfer_holder, transfer_accounts)
values (1, 'VinoLux', '[{"label":"Número Nequi","value":"3000000000"},{"label":"Llave Bre-B","value":"@vinolux"}]')
on conflict (id) do nothing;

alter table public.store_settings enable row level security;

drop policy if exists "Todos ven los datos de pago" on public.store_settings;
create policy "Todos ven los datos de pago" on public.store_settings
  for select using (true);

drop policy if exists "Solo admin cambia datos de pago" on public.store_settings;
create policy "Solo admin cambia datos de pago" on public.store_settings
  for update using (public.is_admin()) with check (public.is_admin());

-- 4) Carpeta de fotos (vinos y QR) ──────────────────────────────────
insert into storage.buckets (id, name, public)
values ('tienda', 'tienda', true)
on conflict (id) do nothing;

drop policy if exists "Admin sube fotos" on storage.objects;
create policy "Admin sube fotos" on storage.objects
  for insert with check (bucket_id = 'tienda' and public.is_admin());

drop policy if exists "Admin cambia fotos" on storage.objects;
create policy "Admin cambia fotos" on storage.objects
  for update using (bucket_id = 'tienda' and public.is_admin());

drop policy if exists "Admin borra fotos" on storage.objects;
create policy "Admin borra fotos" on storage.objects
  for delete using (bucket_id = 'tienda' and public.is_admin());

-- 5) Vinos de ejemplo (los mismos que tiene hoy la app) ─────────────insert into public.wines (id, name, grape, year, price, original_price, category, image, description, aroma, flavor, body, alcohol, serving_temp, pairing, available, sort)
values
  ('tinto-01', 'Vega Carmesí Reserva', 'Cabernet Sauvignon', 2019, 128000, null, 'Tinto', 'https://images.pexels.com/photos/5004027/pexels-photo-5004027.jpeg?auto=compress&cs=tinysrgb&w=600', 'Un tinto estructurado de viñedos del Valle del Maipo. Cosecha reservada en barrica de roble francés durante 18 meses para lograr profundidad y elegancia.', 'Frutos rojos maduros, cedro y un toque de vainilla.', 'Cereza negra, chocolate amargo y taninos sedosos.', 'Medio a completo, con final largo y especiado.', '13.5% vol.', '16 – 18 °C', 'Carnes rojas a la parrilla, costillas barbecue y quesos maduros.', true, 1),
  ('tinto-02', 'Nocturno Malbec', 'Malbec', 2021, 96000, null, 'Tinto', 'https://images.pexels.com/photos/2702805/pexels-photo-2702805.jpeg?auto=compress&cs=tinysrgb&w=600', 'Un Malbec intenso y jugoso de altura, fermentado en tanques de acero inoxidable para conservar toda su fruta fresca.', 'Ciruela, mora y notas florales de violeta.', 'Fruta negra jugosa con un final suave y terroso.', 'Medio, redondo y muy bebible.', '13.8% vol.', '15 – 17 °C', 'Empanadas de carne, pastas con salsa de tomate y pizzas artesanales.', true, 2),
  ('tinto-03', 'Cava Dorada Syrah', 'Syrah', 2018, 154000, null, 'Tinto', 'https://images.pexels.com/photos/3877720/pexels-photo-3877720.jpeg?auto=compress&cs=tinysrgb&w=600', 'Nuestro Syrah insignia: oscuro, especiado y de guardia larga. Ideal para ocasiones especiales y noches tranquilas.', 'Pimienta negra, frutos del bosque y regaliz.', 'Moras concentradas con toques ahumados y de cuero.', 'Completo, taninos firmes y final persistente.', '14.5% vol.', '16 – 18 °C', 'Cordero asado, estofados de caza y quesos azules.', true, 3),
  ('tinto-04', 'Alameda Merlot', 'Merlot', 2022, 78000, null, 'Tinto', 'https://images.pexels.com/photos/39948922/pexels-photo-39948922.jpeg?auto=compress&cs=tinysrgb&w=600', 'Un Merlot fresco y amable, perfecto para quien empieza en el mundo del vino. Franco en nariz, suave en boca.', 'Fresa madura, ciruela y hierbas frescas.', 'Fruta roja dulce con taninos muy suaves.', 'Ligero a medio.', '13.0% vol.', '14 – 16 °C', 'Pollo rostizado, champiñones salteados y quesos semicurados.', true, 4),
  ('blanco-01', 'Luz del Valle Chardonnay', 'Chardonnay', 2022, 89000, null, 'Blanco', 'https://images.pexels.com/photos/2820146/pexels-photo-2820146.jpeg?auto=compress&cs=tinysrgb&w=600', 'Chardonnay fermentado parcialmente en barrica, que aporta cremosidad sin perder frescura. Un blanco versátil para toda ocasión.', 'Piña, mango y un toque de manteca.', 'Melón maduro con notas cítricas y final cremoso.', 'Medio, con buena acidez.', '13.2% vol.', '8 – 10 °C', 'Pescados en salsa cremosa, camarones al ajillo y pastas blancas.', true, 5),
  ('blanco-02', 'Brisa Sauvignon Blanc', 'Sauvignon Blanc', 2023, 74000, null, 'Blanco', 'https://images.pexels.com/photos/11736166/pexels-photo-11736166.jpeg?auto=compress&cs=tinysrgb&w=600', 'Vivo, herbal y muy refrescante. De viñedos fríos cerca de la costa, cosechado de noche para preservar su aroma.', 'Toronja, hierba recién cortada y maracuyá.', 'Cítricos nítidos con un final mineral y seco.', 'Ligero y crocante.', '12.5% vol.', '7 – 9 °C', 'Ceviche, ostras, ensaladas frescas y quesos de cabra.', true, 6),
  ('rosado-01', 'Rosaluna Grenache Rosé', 'Grenache', 2023, 82000, null, 'Rosado', 'https://images.pexels.com/photos/10477128/pexels-photo-10477128.jpeg?auto=compress&cs=tinysrgb&w=600', 'Rosado de Provence estilo pálido y elegante. Prensado directo y fermentación en frío para un color delicado.', 'Fresa, pétalos de rosa y melocotón.', 'Fruta roja fresca con un toque cítrico y seco.', 'Ligero, sedoso y refrescante.', '12.8% vol.', '8 – 10 °C', 'Sushi, tapas, paella suave y postres de frutos rojos.', true, 7),
  ('espumoso-01', 'Brut de la Casa', 'Chardonnay / Pinot Noir', 2021, 168000, null, 'Espumoso', 'https://images.pexels.com/photos/41063034/pexels-photo-41063034.jpeg?auto=compress&cs=tinysrgb&w=600', 'Nuestro espumoso de la casa, método tradicional con 24 meses de crianza sobre lías. Burbuja fina y persistente.', 'Manzana verde, brioche y notas tostadas.', 'Cítricos elegantes con un final seco y mineral.', 'Medio, con burbuja fina y cremosa.', '12.0% vol.', '6 – 8 °C', 'Aperitivos, mariscos, arroces y celebraciones.', true, 8),
  ('espumoso-02', 'Perla Rosada Sparkling', 'Grenache Sparkling', 2022, 142000, null, 'Espumoso', 'https://images.pexels.com/photos/5380145/pexels-photo-5380145.jpeg?auto=compress&cs=tinysrgb&w=600', 'Espumoso rosado de burbuja delicada y carácter festivo. Perfecto para brindar al atardecer.', 'Fresa fresca, pomelo rosado y flores blancas.', 'Fruta roja dulce con acidez equilibrada.', 'Ligero y vibrante.', '11.5% vol.', '6 – 8 °C', 'Brunch, postres de frutas y canapés suaves.', true, 9),
  ('blanco-03', 'Jardín Riesling', 'Riesling', 2023, 94000, null, 'Blanco', 'https://images.pexels.com/photos/18844913/pexels-photo-18844913.jpeg?auto=compress&cs=tinysrgb&w=600', 'Riesling off-dry de viñedos de ladera, con una acidez brillante que lo hace casi eterno en botella.', 'Lima, jazmín y un toque de miel.', 'Piedra frutal dulce equilibrada con acidez vibrante.', 'Ligero a medio.', '12.2% vol.', '7 – 9 °C', 'Comida asiática, pollo al curry y quesos frescos.', true, 10)
on conflict (id) do nothing;
