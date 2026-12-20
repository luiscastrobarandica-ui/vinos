import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  Switch,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { router } from 'expo-router';
import { Plus, Pencil, Trash2, LogOut, ImageUp, X } from 'lucide-react-native';
import { supabase, supabaseConfigured } from '@/lib/supabase';
import { pickAndUploadImage } from '@/lib/uploadImage';
import { useAdmin } from '@/hooks/useAdmin';
import { useCatalog, TransferAccount } from '@/context/CatalogContext';
import { formatCOP } from '@/context/CartContext';
import { Card, Field, Button, Message } from '@/components/admin/AdminUI';
import { colors, fonts } from '@/constants/theme';

const QR_FALLBACK = require('@/assets/images/qr-pago.png');

export default function AdminScreen() {
  const { session, isAdmin, checking, signIn, signOut } = useAdmin();

  if (!supabaseConfigured) return <NotConnected />;
  if (checking) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.wine} />
      </View>
    );
  }
  if (!session) return <Login onSignIn={signIn} />;
  if (!isAdmin) {
    return (
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card title="Esta cuenta no puede administrar">
          <Text style={styles.text}>
            Entraste como {session.user.email}, pero ese correo no está autorizado
            como administrador de la tienda.
          </Text>
          <Button label="Cerrar sesión" variant="secondary" onPress={signOut} />
        </Card>
      </ScrollView>
    );
  }
  return <Dashboard email={session.user.email ?? ''} onSignOut={signOut} />;
}

// ─── Aún no hay Supabase ──────────────────────────────────────────────
function NotConnected() {
  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Card title="Falta conectar Supabase">
        <Text style={styles.text}>
          Para administrar la tienda desde aquí, pon la dirección y la clave
          pública de tu proyecto de Supabase en el archivo constants/config.ts.
        </Text>
        <Text style={styles.text}>
          Mientras tanto la app usa los vinos de prueba que vienen en el código.
        </Text>
      </Card>
    </ScrollView>
  );
}

// ─── Inicio de sesión ─────────────────────────────────────────────────
function Login({ onSignIn }: { onSignIn: (e: string, p: string) => Promise<string | null> }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    if (!email.includes('@') || password.length < 6) {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setBusy(true);
    setError(await onSignIn(email, password));
    setBusy(false);
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
      <Card title="Entrar como administrador">
        <Text style={styles.text}>Solo el dueño de la tienda puede entrar aquí.</Text>
        <Field
          label="Correo"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="tu@correo.com"
        />
        <Field
          label="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="password"
          onSubmitEditing={submit}
        />
        {error ? <Message text={error} tone="error" /> : null}
        <Button label="Entrar" onPress={submit} busy={busy} />
      </Card>
    </ScrollView>
  );
}

// ─── Panel ────────────────────────────────────────────────────────────
function Dashboard({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const { wines, refresh } = useCatalog();

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.topRow}>
        <Text style={styles.signedIn} numberOfLines={1}>
          Conectado como {email}
        </Text>
        <Pressable onPress={onSignOut} style={styles.signOut} accessibilityRole="button">
          <LogOut size={16} color={colors.wine} />
          <Text style={styles.signOutText}>Salir</Text>
        </Pressable>
      </View>

      <Card title={`Vinos (${wines.length})`}>
        <Button
          label="Agregar vino"
          icon={<Plus size={18} color={colors.cream} />}
          onPress={() => router.push('/admin/vino')}
        />
        {wines.map((w) => (
          <WineRow key={w.id} id={w.id} />
        ))}
      </Card>

      <PaymentSettings />
    </ScrollView>
  );
}

function WineRow({ id }: { id: string }) {
  const { getWine, refresh } = useCatalog();
  const wine = getWine(id);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!wine) return null;

  const available = wine.available !== false;

  const toggleAvailable = async (value: boolean) => {
    setError(null);
    const { error: e } = await supabase!
      .from('wines')
      .update({ available: value })
      .eq('id', id);
    if (e) setError('No se pudo cambiar. Inténtalo de nuevo.');
    refresh();
  };

  const remove = async () => {
    setBusy(true);
    const { error: e } = await supabase!.from('wines').delete().eq('id', id);
    setBusy(false);
    if (e) {
      setError('No se pudo borrar. Inténtalo de nuevo.');
      return;
    }
    refresh();
  };

  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <Image source={{ uri: wine.image }} style={styles.rowImage} />
        <View style={{ flex: 1 }}>
          <Text style={styles.rowName} numberOfLines={2}>
            {wine.name}
          </Text>
          <Text style={styles.rowMeta}>
            {wine.category} · {formatCOP(wine.price)}
          </Text>
          <View style={styles.availableRow}>
            <Switch
              value={available}
              onValueChange={toggleAvailable}
              trackColor={{ true: colors.success, false: colors.line }}
            />
            <Text style={[styles.availableText, !available && { color: colors.danger }]}>
              {available ? 'Disponible' : 'Agotado'}
            </Text>
          </View>
        </View>
        <View style={styles.rowActions}>
          <Pressable
            onPress={() => router.push({ pathname: '/admin/vino', params: { id } })}
            style={styles.iconButton}
            accessibilityLabel={`Editar ${wine.name}`}
          >
            <Pencil size={18} color={colors.ink} />
          </Pressable>
          <Pressable
            onPress={() => setConfirm(true)}
            style={styles.iconButton}
            accessibilityLabel={`Borrar ${wine.name}`}
          >
            <Trash2 size={18} color={colors.danger} />
          </Pressable>
        </View>
      </View>

      {confirm && (
        <View style={styles.confirm}>
          <Text style={styles.confirmText}>¿Borrar “{wine.name}”? No se puede deshacer.</Text>
          <View style={styles.confirmButtons}>
            <View style={{ flex: 1 }}>
              <Button label="Cancelar" variant="secondary" onPress={() => setConfirm(false)} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Sí, borrar" variant="danger" busy={busy} onPress={remove} />
            </View>
          </View>
        </View>
      )}
      {error ? <Message text={error} tone="error" /> : null}
    </View>
  );
}

function PaymentSettings() {
  const { settings, refresh } = useCatalog();
  const [holder, setHolder] = useState(settings.transferHolder);
  const [accounts, setAccounts] = useState<TransferAccount[]>(settings.transferAccounts);
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null);

  useEffect(() => {
    setHolder(settings.transferHolder);
    setAccounts(settings.transferAccounts);
  }, [settings]);

  const changeQr = async () => {
    setMsg(null);
    setUploading(true);
    try {
      const url = await pickAndUploadImage('qr');
      if (url) {
        const { error } = await supabase!
          .from('store_settings')
          .update({ qr_url: url, updated_at: new Date().toISOString() })
          .eq('id', 1);
        if (error) throw new Error('No se pudo guardar el QR.');
        await refresh();
        setMsg({ text: 'QR actualizado. Los clientes ya ven el nuevo.', tone: 'ok' });
      }
    } catch (e) {
      setMsg({ text: (e as Error).message, tone: 'error' });
    }
    setUploading(false);
  };

  const save = async () => {
    setMsg(null);
    const clean = accounts
      .map((a) => ({ label: a.label.trim(), value: a.value.trim() }))
      .filter((a) => a.label && a.value);
    if (clean.length === 0) {
      setMsg({ text: 'Deja al menos una cuenta (por ejemplo tu número Nequi).', tone: 'error' });
      return;
    }
    setBusy(true);
    const { error } = await supabase!
      .from('store_settings')
      .update({
        transfer_holder: holder.trim() || 'VinoLux',
        transfer_accounts: clean,
        updated_at: new Date().toISOString(),
      })
      .eq('id', 1);
    setBusy(false);
    if (error) {
      setMsg({ text: 'No se pudo guardar. Inténtalo de nuevo.', tone: 'error' });
      return;
    }
    await refresh();
    setMsg({ text: 'Datos de pago guardados.', tone: 'ok' });
  };

  const update = (i: number, key: keyof TransferAccount, value: string) =>
    setAccounts((prev) => prev.map((a, j) => (j === i ? { ...a, [key]: value } : a)));

  return (
    <Card title="Pago por Nequi / Transferencia">
      <Text style={styles.label}>Código QR</Text>
      <View style={styles.qrRow}>
        <Image
          source={settings.qrUrl ? { uri: settings.qrUrl } : QR_FALLBACK}
          style={styles.qr}
          resizeMode="contain"
        />
        <View style={{ flex: 1, gap: 8 }}>
          <Text style={styles.text}>Elige la foto del QR desde la galería de tu celular.</Text>
          <Button
            label="Cambiar QR"
            variant="secondary"
            icon={<ImageUp size={18} color={colors.wine} />}
            busy={uploading}
            onPress={changeQr}
          />
        </View>
      </View>

      <Field label="A nombre de" value={holder} onChangeText={setHolder} />

      <Text style={styles.label}>Cuentas (cada una sale con su botón “Copiar”)</Text>
      {accounts.map((a, i) => (
        <View key={i} style={styles.accountRow}>
          <View style={{ flex: 1, gap: 8 }}>
            <Field
              label="Nombre"
              value={a.label}
              onChangeText={(v) => update(i, 'label', v)}
              placeholder="Ej: Número Nequi"
            />
            <Field
              label="Número o llave"
              value={a.value}
              onChangeText={(v) => update(i, 'value', v)}
              placeholder="Ej: 3001234567"
              autoCapitalize="none"
            />
          </View>
          <Pressable
            onPress={() => setAccounts((prev) => prev.filter((_, j) => j !== i))}
            style={styles.iconButton}
            accessibilityLabel="Quitar esta cuenta"
          >
            <X size={18} color={colors.danger} />
          </Pressable>
        </View>
      ))}
      <Button
        label="Agregar otra cuenta"
        variant="secondary"
        icon={<Plus size={18} color={colors.wine} />}
        onPress={() => setAccounts((prev) => [...prev, { label: '', value: '' }])}
      />

      {msg ? <Message text={msg.text} tone={msg.tone} /> : null}
      <Button label="Guardar datos de pago" onPress={save} busy={busy} />
    </Card>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  scroll: {
    padding: 16,
    gap: 16,
    paddingBottom: 48,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  text: { fontSize: 14, lineHeight: 20, color: colors.inkSoft },
  label: { fontSize: 14, fontWeight: '600', color: colors.inkSoft },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  signedIn: { flex: 1, fontSize: 13, color: colors.muted },
  signOut: { flexDirection: 'row', alignItems: 'center', gap: 6, padding: 10 },
  signOutText: { fontSize: 14, fontWeight: '600', color: colors.wine },
  row: {
    borderTopWidth: 1,
    borderTopColor: colors.lineSoft,
    paddingTop: 12,
    gap: 10,
  },
  rowMain: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  rowImage: { width: 56, height: 72, borderRadius: 8, backgroundColor: colors.lineSoft },
  rowName: { fontFamily: fonts.displaySemi, fontSize: 16, color: colors.ink },
  rowMeta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  availableRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 },
  availableText: { fontSize: 13, fontWeight: '600', color: colors.success },
  rowActions: { gap: 4 },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ground,
  },
  confirm: { backgroundColor: colors.dangerTint, borderRadius: 10, padding: 12, gap: 10 },
  confirmText: { fontSize: 14, color: colors.ink },
  confirmButtons: { flexDirection: 'row', gap: 10 },
  qrRow: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  qr: {
    width: 120,
    height: 120,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: '#FFFFFF',
  },
  accountRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-start',
    backgroundColor: colors.ground,
    borderRadius: 10,
    padding: 10,
  },
});
