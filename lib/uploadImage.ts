import * as ImagePicker from 'expo-image-picker';
import { supabase, STORAGE_BUCKET } from '@/lib/supabase';

// Abre la galería, sube la foto elegida a Supabase y devuelve su enlace.
// Devuelve null si el usuario cancela. Lanza un error con mensaje en español
// si algo falla.
export async function pickAndUploadImage(folder: 'vinos' | 'qr'): Promise<string | null> {
  if (!supabase) throw new Error('Supabase no está conectado.');

  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    throw new Error('Necesitamos permiso para ver tus fotos. Actívalo en Ajustes.');
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.75,
    allowsEditing: folder === 'vinos',
    aspect: folder === 'vinos' ? [4, 5] : undefined,
  });
  if (result.canceled || !result.assets?.length) return null;

  const asset = result.assets[0];
  const contentType = asset.mimeType ?? 'image/jpeg';
  const ext = contentType.split('/')[1]?.replace('jpeg', 'jpg') ?? 'jpg';
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const body = await (await fetch(asset.uri)).arrayBuffer();
  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, body, { contentType, upsert: false });
  if (error) throw new Error('No se pudo subir la foto. Revisa tu internet e inténtalo de nuevo.');

  return supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}
