import { View, Text, StyleSheet } from 'react-native';
import { Wine } from 'lucide-react-native';
import { colors, fonts } from '@/constants/theme';
import { BRAND_NAME, BRAND_TAGLINE } from '@/constants/config';

interface Props {
  // 'dark' = sobre fondo oscuro (letras claras); 'light' = sobre fondo claro
  tone?: 'dark' | 'light';
  size?: 'md' | 'lg';
}

// Copa + nombre + lema, como en el diseño de VinoLux
export default function BrandLogo({ tone = 'dark', size = 'md' }: Props) {
  const big = size === 'lg';
  const nameColor = tone === 'dark' ? colors.cream : colors.ink;
  const taglineColor = tone === 'dark' ? colors.creamMuted : colors.goldInk;

  return (
    <View style={styles.row} accessibilityRole="header" accessibilityLabel={BRAND_NAME}>
      <Wine
        size={big ? 46 : 34}
        color={colors.wine}
        fill={colors.wine}
        strokeWidth={1.4}
      />
      <View>
        <Text style={[styles.name, { color: nameColor }, big && styles.nameLg]}>
          {BRAND_NAME}
        </Text>
        <Text style={[styles.tagline, { color: taglineColor }, big && styles.taglineLg]}>
          {BRAND_TAGLINE}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  name: {
    fontFamily: fonts.displaySemi,
    fontSize: 26,
    lineHeight: 30,
    letterSpacing: 0.2,
  },
  nameLg: {
    fontSize: 34,
    lineHeight: 38,
  },
  tagline: {
    fontFamily: fonts.displayItalic,
    fontSize: 13,
    marginTop: -1,
  },
  taglineLg: {
    fontSize: 15,
  },
});
