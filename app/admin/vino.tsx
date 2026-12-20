import { useState } from 'react';
import { View, Text, ScrollView, Image, Pressable, Switch, StyleSheet } from 'react-native';
import { router, useLocalSearchParams, Stack } from 'expo-router';
import { ImageUp } from 'lucide-react-native';
import { supabase } from '@/lib/supabase';
import { pickAndUploadImage } from '@/lib/uploadImage';
import { useCatalog, wineToRow } from '@/context/CatalogContext';
import { Wine, WineCategory } from '@/types/wine';
import { Card, Field, Button, Message } from '@/components/admin/AdminUI';
import { colors } from '@/constants/theme';

const CATEGORIES: WineCategory[] = ['Tinto', 'Blanco', 'Rosado', 'Espumoso'];

const onlyDigits = (v: string) => v.replace(/\D/g, '');

export default function WineEditScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { getWine, wines, refresh } = useCatalog();
  const existing = id ? getWine(id) : undefined;

  const [form, setForm] = useState({
    name: existing?.name ?? '',
    grape: existing?.grape ?? '',
    year: existing?.year ? String(existing.year) : '',
    price: existing ? String(existing.price) : '',
    originalPrice: existing?.originalPrice ? String(existing.originalPrice) : '',
    category: (existing?.category ?? 'Tinto') as WineCategory,
    image: existing?.image ?? '',
    description: existing?.description ?? '',
    aroma: existing?.aroma ?? '',
    flavor: existing?.flavor ?? '',
    body: existing?.body ?? '',
    alcohol: existing?.alcohol ?? '',
    servingTemp: existing?.servingTemp ?? '',
    pairing: existing?.pairing ?? '',
    available: existing?.available !== false,
  });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const choosePhoto = async () => {
    setError(null);
    setUploading(true);
    try {
      const url = await pickAndUploadImage('vinos');
      if (url) set('image', url);
    } catch (e) {
      setError((e as Error).message);
    }
    setUploading(false);
  };

  const save = async () => {
    setError(null);
    const price = Number(form.price);
    const originalPrice = Number(form.originalPrice) || undefined;
    if (form.name.trim().length < 2) return setError('Escribe el nombre del vino.');
    if (!price) return setError('Escribe el precio.');
    if (!form.image) return setError('Elige una foto del vino.');
    if (originalPrice !== undefined && originalPrice <= price)
      return setError('El “precio antes” debe ser mayor que el precio actual.');

    const wine: Wine = {
      id: existing?.id ?? `vino-${Date.now()}`,
      name: form.name.trim(),
      grape: form.grape.trim(),
      year: Number(form.year) || 0,
      price,
      originalPrice,
      category: form.category,
      image: form.image,
      description: form.description.trim(),
      aroma: form.aroma.trim(),
      flavor: form.flavor.trim(),
      body: form.body.trim(),
      alcohol: form.alcohol.trim(),
      servingTemp: form.servingTemp.trim(),
      pairing: form.pairing.trim(),
      available: form.available,
    };

    setSaving(true);
    const { error: e } = await supabase!
      .from('wines')
      .upsert(wineToRow(wine, existing ? undefined : wines.length + 1));
    setSaving(false);
    if (e) return setError('No se pudo guardar. Revisa tu internet e inténtalo de nuevo.');
    await refresh();
    router.back();
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: existing ? 'Editar vino' : 'Agregar vino' }} />

      <Card title="Foto">
        <View style={styles.photoRow}>
          {form.image ? (
            <Image source={{ uri: form.image }} style={styles.photo} />
          ) : (
            <View style={[styles.photo, styles.photoEmpty]}>
              <Text style={styles.photoEmptyText}>Sin foto</Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Button
              label={form.image ? 'Cambiar foto' : 'Elegir foto'}
              variant="secondary"
              icon={<ImageUp size={18} color={colors.wine} />}
              busy={uploading}
              onPress={choosePhoto}
            />
          </View>
        </View>
      </Card>

      <Card title="Datos principales">
        <Field label="Nombre" value={form.name} onChangeText={(v) => set('name', v)} placeholder="Ej: Nocturno Malbec" />
        <Text style={styles.label}>Tipo</Text>
        <View style={styles.chips}>
          {CATEGORIES.map((c) => (
            <Pressable
              key={c}
              onPress={() => set('category', c)}
              style={[styles.chip, form.category === c && styles.chipActive]}
              accessibilityRole="button"
              accessibilityState={{ selected: form.category === c }}
            >
              <Text style={[styles.chipText, form.category === c && styles.chipTextActive]}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <Field label="Cepa (uva)" value={form.grape} onChangeText={(v) => set('grape', v)} placeholder="Ej: Malbec" />
        <Field
          label="Cosecha (año)"
          value={form.year}
          onChangeText={(v) => set('year', onlyDigits(v).slice(0, 4))}
          keyboardType="number-pad"
          placeholder="Ej: 2021"
        />
        <Field
          label="Precio"
          value={form.price}
          onChangeText={(v) => set('price', onlyDigits(v).slice(0, 9))}
          keyboardType="number-pad"
          placeholder="Ej: 96000"
          hint="Solo números, sin puntos ni signo $."
        />
        <Field
          label="Precio antes (opcional)"
          value={form.originalPrice}
          onChangeText={(v) => set('originalPrice', onlyDigits(v).slice(0, 9))}
          keyboardType="number-pad"
          placeholder="Déjalo vacío si no está en oferta"
          hint="Si lo llenas, el vino sale con la etiqueta “Oferta” y este precio tachado."
        />
        <View style={styles.switchRow}>
          <Switch
            value={form.available}
            onValueChange={(v) => set('available', v)}
            trackColor={{ true: colors.success, false: colors.line }}
          />
          <Text style={styles.label}>{form.available ? 'Disponible' : 'Agotado'}</Text>
        </View>
      </Card>

      <Card title="Descripción y cata (opcional)">
        <Field label="Descripción" value={form.description} onChangeText={(v) => set('description', v)} multiline />
        <Field label="Aroma" value={form.aroma} onChangeText={(v) => set('aroma', v)} />
        <Field label="Sabor" value={form.flavor} onChangeText={(v) => set('flavor', v)} />
        <Field label="Cuerpo" value={form.body} onChangeText={(v) => set('body', v)} />
        <Field label="Alcohol" value={form.alcohol} onChangeText={(v) => set('alcohol', v)} placeholder="Ej: 13.5% vol." />
        <Field label="Servir a" value={form.servingTemp} onChangeText={(v) => set('servingTemp', v)} placeholder="Ej: 16 – 18 °C" />
        <Field label="Va perfecto con" value={form.pairing} onChangeText={(v) => set('pairing', v)} multiline />
      </Card>

      {error ? <Message text={error} tone="error" /> : null}
      <Button label={existing ? 'Guardar cambios' : 'Agregar vino'} onPress={save} busy={saving} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    padding: 16,
    gap: 16,
    paddingBottom: 48,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  label: { fontSize: 14, fontWeight: '600', color: colors.inkSoft },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 96, height: 120, borderRadius: 10, backgroundColor: colors.lineSoft },
  photoEmpty: { alignItems: 'center', justifyContent: 'center' },
  photoEmptyText: { fontSize: 13, color: colors.muted },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 16,
    height: 40,
    justifyContent: 'center',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.ground,
  },
  chipActive: { backgroundColor: colors.wine, borderColor: colors.wine },
  chipText: { fontSize: 14, color: colors.inkSoft, fontWeight: '500' },
  chipTextActive: { color: colors.cream, fontWeight: '600' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
});
