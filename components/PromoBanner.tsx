import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { colors, fonts } from '@/constants/theme';
import { FREE_SHIPPING_THRESHOLD } from '@/constants/config';
import { formatCOP } from '@/context/CartContext';
import { useIsWide } from '@/hooks/useLayout';

const PROMO_IMAGE =
  'https://images.pexels.com/photos/41419255/pexels-photo-41419255.jpeg?auto=compress&cs=tinysrgb&w=1200';

// Banner "Disfruta el buen vino con los mejores beneficios"
export default function PromoBanner() {
  const wide = useIsWide();

  return (
    <View style={[styles.banner, wide && styles.bannerWide]}>
      <Image source={{ uri: PROMO_IMAGE }} style={styles.image} />
      <View style={styles.shade} />
      <View style={[styles.content, wide && styles.contentWide]}>
        <View style={{ flexShrink: 1 }}>
          <Text style={[styles.title, wide && styles.titleWide]}>
            Disfruta el buen vino{'\n'}con los mejores beneficios
          </Text>
          <Text style={styles.text}>
            Compras desde {formatCOP(FREE_SHIPPING_THRESHOLD)} con{' '}
            <Text style={styles.textUnderline}>domicilio gratis</Text>
          </Text>
        </View>
        <Pressable
          onPress={() => router.navigate('/buscar')}
          style={({ pressed }) => [styles.button, pressed && { opacity: 0.9 }]}
          accessibilityRole="button"
        >
          <Text style={styles.buttonText}>¡Aprovecha!</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: colors.night,
    minHeight: 170,
  },
  bannerWide: {
    minHeight: 140,
  },
  image: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    width: '70%',
    height: '100%',
  },
  shade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(23, 18, 19, 0.6)',
  },
  content: {
    flex: 1,
    padding: 22,
    gap: 16,
    justifyContent: 'center',
  },
  contentWide: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 36,
    gap: 60,
    justifyContent: 'flex-start',
  },
  title: {
    fontFamily: fonts.displaySemi,
    fontSize: 23,
    lineHeight: 28,
    color: colors.gold,
  },
  titleWide: {
    fontSize: 30,
    lineHeight: 36,
  },
  text: {
    fontSize: 15,
    color: colors.cream,
    marginTop: 8,
  },
  textUnderline: {
    textDecorationLine: 'underline',
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: colors.gold,
    paddingHorizontal: 22,
    height: 46,
    justifyContent: 'center',
    borderRadius: 10,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.night,
  },
});
