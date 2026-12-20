import { View, Text, Pressable, Linking, StyleSheet } from 'react-native';
import { MessageCircle } from 'lucide-react-native';
import BrandLogo from '@/components/BrandLogo';
import { colors } from '@/constants/theme';
import { WHATSAPP_NUMBER } from '@/constants/config';
import { useIsWide, CONTENT_MAX } from '@/hooks/useLayout';

// Pie de página oscuro con el logo, WhatsApp y el aviso legal.
export default function SiteFooter() {
  const wide = useIsWide();

  return (
    <View style={styles.footer}>
      <View style={[styles.inner, wide && styles.innerWide]}>
        <BrandLogo tone="dark" />
        <Pressable
          onPress={() =>
            Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}`).catch(() => undefined)
          }
          style={styles.whatsapp}
          accessibilityRole="link"
          accessibilityLabel="Escríbenos por WhatsApp"
        >
          <MessageCircle size={22} color={colors.cream} strokeWidth={1.8} />
          <Text style={styles.whatsappText}>Escríbenos por WhatsApp</Text>
        </Pressable>
      </View>
      <Text style={styles.legal}>
        El exceso de alcohol es perjudicial para la salud. Prohibida la venta de
        bebidas alcohólicas a menores de edad.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: {
    backgroundColor: colors.night,
    paddingTop: 26,
    paddingBottom: 22,
    marginTop: 32,
  },
  inner: {
    paddingHorizontal: 20,
    gap: 18,
  },
  innerWide: {
    width: '100%',
    maxWidth: CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  whatsapp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.nightLine,
    borderRadius: 999,
    paddingHorizontal: 16,
    height: 44,
  },
  whatsappText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.cream,
  },
  legal: {
    fontSize: 12,
    lineHeight: 17,
    color: colors.creamMuted,
    textAlign: 'center',
    paddingHorizontal: 24,
    marginTop: 22,
  },
});
