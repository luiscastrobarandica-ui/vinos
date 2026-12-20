import { useMemo, useRef, useState, type ComponentRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  Pressable,
  useWindowDimensions,
} from 'react-native';
import { router } from 'expo-router';
import { ArrowRight, Wine as WineIcon } from 'lucide-react-native';
import { useCatalog } from '@/context/CatalogContext';
import { Wine, WineCategory } from '@/types/wine';
import WineCard from '@/components/WineCard';
import WineDetailModal from '@/components/WineDetailModal';
import BenefitsStrip from '@/components/BenefitsStrip';
import PromoBanner from '@/components/PromoBanner';
import SiteFooter from '@/components/SiteFooter';
import CartPanel from '@/components/CartPanel';
import { colors, fonts } from '@/constants/theme';
import { useIsWide, CONTENT_MAX } from '@/hooks/useLayout';

const CATEGORIES: Array<WineCategory | 'Todos'> = [
  'Todos',
  'Tinto',
  'Blanco',
  'Rosado',
  'Espumoso',
];

const HERO_IMAGE =
  'https://images.pexels.com/photos/2702805/pexels-photo-2702805.jpeg?auto=compress&cs=tinysrgb&w=1600';

export default function HomeScreen() {
  const wide = useIsWide();
  const { wines } = useCatalog();
  const { width } = useWindowDimensions();
  const [category, setCategory] = useState<WineCategory | 'Todos'>('Todos');
  const [selected, setSelected] = useState<Wine | null>(null);
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const [catalogY, setCatalogY] = useState(0);

  const filtered = useMemo(
    () => wines.filter((w) => category === 'Todos' || w.category === category),
    [wines, category]
  );

  // 4 columnas en computadora, 3 en tablet, 2 en celular
  const columns = wide ? 4 : width >= 700 ? 3 : 2;

  return (
    <View style={styles.screen}>
      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false}>
        {/* ── Portada ───────────────────────────────── */}
        <View style={[styles.hero, wide && styles.heroWide]}>
          <Image source={{ uri: HERO_IMAGE }} style={styles.heroImage} />
          <View style={styles.heroShade} />
          <View style={[styles.heroShadeLeft, wide && { width: '62%' }]} />
          <View style={[styles.heroContent, wide && styles.heroContentWide]}>
            <Text style={[styles.heroTitle, wide && styles.heroTitleWide]}>
              Grandes vinos,{'\n'}grandes momentos
            </Text>
            <Text style={[styles.heroText, wide && styles.heroTextWide]}>
              Seleccionamos los mejores vinos del mundo para que disfrutes cada
              ocasión.
            </Text>
            <Pressable
              onPress={() => scrollRef.current?.scrollTo({ y: catalogY, animated: true })}
              style={({ pressed }) => [styles.heroButton, pressed && { opacity: 0.9 }]}
              accessibilityRole="button"
            >
              <Text style={styles.heroButtonText}>Explorar catálogo</Text>
              <ArrowRight size={19} color={colors.cream} strokeWidth={2.25} />
            </Pressable>
          </View>
        </View>

        <BenefitsStrip />

        {/* ── Nuestros vinos (+ carrito al lado en computadora) ── */}
        <View
          style={[styles.main, wide && styles.mainWide]}
          onLayout={(e) => setCatalogY(e.nativeEvent.layout.y)}
        >
          <View style={{ flex: 1 }}>
            <View style={styles.sectionHeader}>
              <View>
                <Text style={[styles.sectionTitle, wide && styles.sectionTitleWide]}>
                  Nuestros Vinos
                </Text>
                <View style={styles.sectionAccent} />
              </View>
              <Pressable
                onPress={() => router.navigate('/buscar')}
                style={styles.seeAll}
                accessibilityRole="link"
              >
                <Text style={styles.seeAllText}>Ver todos los vinos</Text>
                <ArrowRight size={16} color={colors.wine} strokeWidth={2.25} />
              </Pressable>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Pressable
                    key={cat}
                    style={[styles.chip, active && styles.chipActive]}
                    onPress={() => setCategory(cat)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                  >
                    <Text style={[styles.chipText, active && styles.chipTextActive]}>
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>

            {filtered.length === 0 ? (
              <View style={styles.noResults}>
                <WineIcon size={34} color={colors.gold} strokeWidth={1.5} />
                <Text style={styles.noResultsTitle}>Sin vinos en esta categoría</Text>
              </View>
            ) : (
              <View style={styles.grid}>
                {filtered.map((wine) => (
                  <View
                    key={wine.id}
                    style={[styles.gridItem, { width: `${100 / columns}%` }]}
                  >
                    <WineCard wine={wine} onPress={setSelected} />
                  </View>
                ))}
              </View>
            )}
          </View>

          {wide && (
            <View style={styles.sidebar}>
              <CartPanel />
            </View>
          )}
        </View>

        <View style={[styles.promoWrap, wide && styles.promoWrapWide]}>
          <PromoBanner />
        </View>

        <SiteFooter />
      </ScrollView>

      <WineDetailModal wine={selected} onClose={() => setSelected(null)} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  hero: {
    height: 360,
    backgroundColor: colors.night,
    overflow: 'hidden',
  },
  heroWide: {
    height: 420,
  },
  heroImage: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%',
  },
  heroShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(23, 18, 19, 0.45)',
  },
  heroShadeLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: '100%',
    backgroundColor: 'rgba(23, 18, 19, 0.35)',
  },
  heroContent: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  heroContentWide: {
    width: '100%',
    maxWidth: CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 56,
  },
  heroTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 38,
    lineHeight: 42,
    color: '#FFFFFF',
    letterSpacing: -0.5,
  },
  heroTitleWide: {
    fontSize: 64,
    lineHeight: 68,
  },
  heroText: {
    fontFamily: fonts.displayItalic,
    fontSize: 18,
    lineHeight: 25,
    color: colors.cream,
    marginTop: 14,
    maxWidth: 440,
  },
  heroTextWide: {
    fontSize: 23,
    lineHeight: 31,
  },
  heroButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 26,
    backgroundColor: colors.wine,
    paddingHorizontal: 26,
    height: 52,
    borderRadius: 999,
  },
  heroButtonText: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.cream,
  },
  main: {
    paddingHorizontal: 10,
    paddingTop: 26,
  },
  mainWide: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 24,
    width: '100%',
    maxWidth: CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 26,
    paddingTop: 36,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    gap: 12,
  },
  sectionTitle: {
    fontFamily: fonts.displaySemi,
    fontSize: 28,
    color: colors.ink,
  },
  sectionTitleWide: {
    fontSize: 36,
  },
  sectionAccent: {
    width: 30,
    height: 2,
    backgroundColor: colors.wine,
    marginTop: 8,
  },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.wine,
  },
  chips: {
    paddingHorizontal: 6,
    paddingTop: 16,
    paddingBottom: 6,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 16,
    height: 38,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipActive: {
    backgroundColor: colors.wine,
    borderColor: colors.wine,
  },
  chipText: {
    fontSize: 14,
    color: colors.inkSoft,
    fontWeight: '500',
  },
  chipTextActive: {
    color: colors.cream,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  gridItem: {
    padding: 6,
  },
  noResults: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 44,
  },
  noResultsTitle: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.ink,
  },
  sidebar: {
    width: 300,
    marginTop: 4,
  },
  promoWrap: {
    paddingHorizontal: 16,
    marginTop: 24,
  },
  promoWrapWide: {
    width: '100%',
    maxWidth: CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 32,
    marginTop: 36,
  },
});
