import { useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, SlidersHorizontal, Wine as WineLucide } from 'lucide-react-native';
import { useCatalog } from '@/context/CatalogContext';
import type { Wine, WineCategory } from '@/types/wine';
import WineCard from '@/components/WineCard';
import WineDetailModal from '@/components/WineDetailModal';
import { colors, fonts } from '@/constants/theme';
import { useIsWide } from '@/hooks/useLayout';

const TYPES: Array<WineCategory | 'Todos'> = [
  'Todos',
  'Tinto',
  'Blanco',
  'Rosado',
  'Espumoso',
];

const PRICES = [
  { label: 'Todos', min: 0, max: Infinity },
  { label: '< $80.000', min: 0, max: 80000 },
  { label: '$80k – $120k', min: 80000, max: 120000 },
  { label: '> $120.000', min: 120000, max: Infinity },
];

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [type, setType] = useState<WineCategory | 'Todos'>('Todos');
  const [priceIdx, setPriceIdx] = useState(0);
  const [selected, setSelected] = useState<Wine | null>(null);
  const wide = useIsWide();
  const { wines } = useCatalog();
  const { width } = useWindowDimensions();
  // 4 columnas en computadora, 3 en tablet, 2 en celular
  const columns = wide ? 4 : width >= 700 ? 3 : 2;

  const results = useMemo(() => {
    const price = PRICES[priceIdx];
    const q = query.trim().toLowerCase();
    return wines.filter((w) => {
      if (type !== 'Todos' && w.category !== type) return false;
      if (w.price < price.min || w.price > price.max) return false;
      if (
        q &&
        !w.name.toLowerCase().includes(q) &&
        !w.grape.toLowerCase().includes(q)
      )
        return false;
      return true;
    });
  }, [wines, query, type, priceIdx]);

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <View style={styles.header}>
          <Text style={styles.title}>Buscar vinos</Text>
          <Text style={styles.subtitle}>
            Encuentra por nombre, cepa, tipo o precio.
          </Text>
        </View>

        <View style={styles.searchRow}>
          <Search size={20} color="#78716C" />
          <TextInput
            style={styles.searchInput}
            placeholder="Malbec, Chardonnay, Brut..."
            placeholderTextColor="#A8A29E"
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.filterSection}>
          <View style={styles.filterHeader}>
            <SlidersHorizontal size={16} color="#722F37" />
            <Text style={styles.filterTitle}>Tipo de vino</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {TYPES.map((t) => (
              <TouchableOpacity
                key={t}
                style={[styles.chip, type === t && styles.chipActive]}
                onPress={() => setType(t)}
              >
                <Text style={[styles.chipText, type === t && styles.chipTextActive]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          <View style={[styles.filterHeader, { marginTop: 16 }]}>
            <SlidersHorizontal size={16} color="#722F37" />
            <Text style={styles.filterTitle}>Rango de precio</Text>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsRow}>
            {PRICES.map((p, i) => (
              <TouchableOpacity
                key={p.label}
                style={[styles.chip, priceIdx === i && styles.chipActive]}
                onPress={() => setPriceIdx(i)}
              >
                <Text style={[styles.chipText, priceIdx === i && styles.chipTextActive]}>
                  {p.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <Text style={styles.resultCount}>
          {results.length} {results.length === 1 ? 'vino encontrado' : 'vinos encontrados'}
        </Text>

        {results.length === 0 ? (
          <View style={styles.empty}>
            <WineLucide size={40} color="#C5A059" />
            <Text style={styles.emptyTitle}>Sin resultados</Text>
            <Text style={styles.emptyText}>
              Prueba con otro nombre, cepa o rango de precio.
            </Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {results.map((wine) => (
              <View key={wine.id} style={[styles.gridItem, { width: `${100 / columns}%` }]}>
                <WineCard wine={wine} onPress={setSelected} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      <WineDetailModal wine={selected} onClose={() => setSelected(null)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  scroll: {
    paddingBottom: 40,
    width: '100%',
    maxWidth: 1200,
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 8,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: '#78716C',
    marginTop: 4,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEBE6',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1C1917',
  },
  filterSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  filterHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 10,
  },
  filterTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
  },
  chipsRow: {
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEBE6',
  },
  chipActive: {
    backgroundColor: '#722F37',
    borderColor: '#722F37',
  },
  chipText: {
    fontSize: 13,
    color: '#44403C',
    fontWeight: '500',
  },
  chipTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  resultCount: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 8,
    fontSize: 13,
    color: '#78716C',
  },
  empty: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 20,
    color: colors.ink,
  },
  emptyText: {
    fontSize: 14,
    color: '#78716C',
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 10,
  },
  gridItem: {
    padding: 6,
  },
});
