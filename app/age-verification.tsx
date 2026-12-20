import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Wine, ShieldCheck } from 'lucide-react-native';
import { useAgeGate } from '@/context/AgeGateContext';
import { colors, fonts } from '@/constants/theme';
import { BRAND_NAME, BRAND_TAGLINE } from '@/constants/config';

export default function AgeVerificationScreen() {
  const { confirmAdult } = useAgeGate();
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      {/* La imagen de fondo va primero para quedar DETRÁS del contenido */}
      <Image
        source={{
          uri: 'https://images.pexels.com/photos/41419255/pexels-photo-41419255.jpeg?auto=compress&cs=tinysrgb&w=800',
        }}
        style={styles.backgroundImage}
        blurRadius={4}
      />
      <View style={styles.content}>
        <View style={styles.logoWrap}>
          <Wine size={48} color={colors.wine} fill={colors.wine} strokeWidth={1.4} />
          <Text style={styles.brand}>{BRAND_NAME}</Text>
          <Text style={styles.tagline}>{BRAND_TAGLINE}</Text>
        </View>

        <View style={styles.card}>
          <View style={styles.iconRow}>
            <ShieldCheck size={22} color="#722F37" />
            <Text style={styles.cardTitle}>Verificación de edad</Text>
          </View>
          <Text style={styles.text}>
            Para entrar necesitas ser mayor de 18 años. La venta de alcohol a
            menores está prohibida por ley.
          </Text>
          <Text style={styles.subText}>
            Bebe con moderación y de forma responsable.
          </Text>
        </View>

        <TouchableOpacity style={styles.yesButton} onPress={confirmAdult}>
          <Text style={styles.yesButtonText}>Sí, soy mayor de 18</Text>
        </TouchableOpacity>
        <Text style={styles.noText}>
          Si eres menor de edad, no podrás comprar en esta tienda.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.night,
  },
  backgroundImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.35,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 20,
    width: '100%',
    maxWidth: 480, // en computadora queda centrado
    alignSelf: 'center',
  },
  logoWrap: {
    alignItems: 'center',
    gap: 6,
  },
  brand: {
    fontFamily: fonts.display,
    fontSize: 40,
    color: colors.cream,
    letterSpacing: -0.4,
    marginTop: 10,
  },
  tagline: {
    fontFamily: fonts.displayItalic,
    fontSize: 17,
    color: colors.gold,
  },
  card: {
    backgroundColor: 'rgba(250, 249, 246, 0.95)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: '#E7DCC3',
  },
  iconRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
  },
  text: {
    fontSize: 15,
    lineHeight: 22,
    color: '#1C1917',
  },
  subText: {
    fontSize: 13,
    color: '#78716C',
    marginTop: 8,
  },
  yesButton: {
    backgroundColor: colors.gold,
    height: 56,
    justifyContent: 'center',
    borderRadius: 14,
    alignItems: 'center',
  },
  yesButtonText: {
    color: colors.wineDeep,
    fontSize: 16,
    fontWeight: '700',
  },
  noText: {
    fontSize: 12,
    color: '#D6D3D1',
    textAlign: 'center',
  },
});
