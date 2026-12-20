import { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { Copy, Check, QrCode } from 'lucide-react-native';
import { colors } from '@/constants/theme';
import { useCatalog } from '@/context/CatalogContext';
import { formatCOP } from '@/context/CartContext';

// QR de respaldo (si aún no has subido uno desde "Administrar tienda").
const QR_IMAGE = require('@/assets/images/qr-pago.png');

interface Props {
  total: number;
}

// Datos para pagar por Nequi o transferencia: llaves con botón "Copiar" y QR.
export default function TransferInfo({ total }: Props) {
  const { settings } = useCatalog();
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const copy = async (label: string, value: string) => {
    try {
      await Clipboard.setStringAsync(value);
      setCopied(label);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(null), 2000);
    } catch {
      // Si no se pudo copiar, el número sigue visible para escribirlo a mano
    }
  };

  return (
    <View style={styles.box}>
      <Text style={styles.title}>Paga {formatCOP(total)} a estas cuentas</Text>
      <Text style={styles.help}>A nombre de {settings.transferHolder}.</Text>

      {settings.transferAccounts.map(({ label, value }) => {
        const done = copied === label;
        return (
          <View key={label} style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>{label}</Text>
              <Text style={styles.value} selectable>
                {value}
              </Text>
            </View>
            <Pressable
              onPress={() => copy(label, value)}
              style={({ pressed }) => [
                styles.copyButton,
                done && styles.copyButtonDone,
                pressed && { opacity: 0.85 },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Copiar ${label}`}
            >
              {done ? (
                <Check size={16} color={colors.cream} strokeWidth={2.5} />
              ) : (
                <Copy size={16} color={colors.cream} strokeWidth={2} />
              )}
              <Text style={styles.copyText}>{done ? '¡Copiado!' : 'Copiar'}</Text>
            </Pressable>
          </View>
        );
      })}

      <View style={styles.qrWrap}>
        <View style={styles.qrHeader}>
          <QrCode size={16} color={colors.wine} />
          <Text style={styles.qrTitle}>O escanea el código QR</Text>
        </View>
        <Image
          source={settings.qrUrl ? { uri: settings.qrUrl } : QR_IMAGE}
          style={styles.qr}
          resizeMode="contain"
          accessibilityLabel="Código QR para pagar"
        />
      </View>

      <Text style={styles.note}>
        Después de pagar, envía el comprobante por el chat de WhatsApp del pedido.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.wineTint,
    gap: 10,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  help: {
    fontSize: 13,
    color: colors.inkSoft,
    marginTop: -6,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingVertical: 10,
    paddingLeft: 12,
    paddingRight: 8,
  },
  label: {
    fontSize: 12,
    color: colors.muted,
  },
  value: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.ink,
    marginTop: 1,
    fontVariant: ['tabular-nums'],
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 40,
    minWidth: 104,
    justifyContent: 'center',
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: colors.wine,
  },
  copyButtonDone: {
    backgroundColor: colors.success,
  },
  copyText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.cream,
  },
  qrWrap: {
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    padding: 12,
    gap: 10,
  },
  qrHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qrTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  qr: {
    width: 200,
    height: 200,
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },
});
