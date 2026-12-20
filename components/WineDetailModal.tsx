import { useEffect, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Modal,
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  Pressable,
} from 'react-native';
import { X, Minus, Plus, UtensilsCrossed } from 'lucide-react-native';
import { Wine } from '@/types/wine';
import { useCart, formatCOP } from '@/context/CartContext';
import { colors, fonts } from '@/constants/theme';

interface Props {
  wine: Wine | null;
  onClose: () => void;
}

export default function WineDetailModal({ wine, onClose }: Props) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const insets = useSafeAreaInsets();

  // Cada vez que se abre un vino distinto, la cantidad vuelve a 1
  useEffect(() => {
    setQty(1);
  }, [wine?.id]);

  if (!wine) return null;

  const facts = [
    { label: 'Alcohol', value: wine.alcohol.replace(' vol.', '') },
    { label: 'Servir a', value: wine.servingTemp },
    { label: 'Cosecha', value: String(wine.year) },
  ];

  const notes = [
    { label: 'Aroma', value: wine.aroma },
    { label: 'Sabor', value: wine.flavor },
    { label: 'Cuerpo', value: wine.body },
  ];

  return (
    <Modal
      visible={!!wine}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 120 + insets.bottom }}
          bounces={false}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.imageWrap}>
            <Image source={{ uri: wine.image }} style={styles.image} />
            <View style={styles.imageShade} />
          </View>

          <View style={styles.sheet}>
            <Text style={styles.category}>
              {wine.category} · {wine.grape}
            </Text>
            <Text style={styles.name}>{wine.name}</Text>
            <Text style={styles.price}>{formatCOP(wine.price)}</Text>

            <View style={styles.facts}>
              {facts.map((f, i) => (
                <View
                  key={f.label}
                  style={[styles.fact, i > 0 && styles.factDivider]}
                >
                  <Text style={styles.factValue}>{f.value}</Text>
                  <Text style={styles.factLabel}>{f.label}</Text>
                </View>
              ))}
            </View>

            <Text style={styles.description}>{wine.description}</Text>

            <Text style={styles.sectionTitle}>Notas de cata</Text>
            <View style={styles.notes}>
              {notes.map((n, i) => (
                <View
                  key={n.label}
                  style={[styles.noteRow, i < notes.length - 1 && styles.noteDivider]}
                >
                  <Text style={styles.noteLabel}>{n.label}</Text>
                  <Text style={styles.noteValue}>{n.value}</Text>
                </View>
              ))}
            </View>

            <View style={styles.pairing}>
              <View style={styles.pairingHeader}>
                <UtensilsCrossed size={16} color={colors.wine} />
                <Text style={styles.pairingTitle}>Va perfecto con</Text>
              </View>
              <Text style={styles.pairingText}>{wine.pairing}</Text>
            </View>
          </View>
        </ScrollView>

        <Pressable
          onPress={onClose}
          style={[styles.closeButton, { top: Math.max(insets.top, 12) + 8 }]}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Cerrar detalle"
        >
          <X size={20} color={colors.ink} strokeWidth={2.25} />
        </Pressable>

        <View
          style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) + 8 }]}
        >
          <View style={styles.qtySelector}>
            <Pressable
              onPress={() => setQty((q) => Math.max(1, q - 1))}
              style={[styles.qtyButton, qty === 1 && styles.qtyButtonDisabled]}
              disabled={qty === 1}
              accessibilityRole="button"
              accessibilityLabel="Quitar una botella"
            >
              <Minus size={18} color={colors.ink} />
            </Pressable>
            <Text style={styles.qtyText}>{qty}</Text>
            <Pressable
              onPress={() => setQty((q) => q + 1)}
              style={styles.qtyButton}
              accessibilityRole="button"
              accessibilityLabel="Agregar una botella"
            >
              <Plus size={18} color={colors.ink} />
            </Pressable>
          </View>
          <Pressable
            style={({ pressed }) => [
              styles.addButton,
              wine.available === false && { backgroundColor: colors.faint },
              pressed && { opacity: 0.9 },
            ]}
            disabled={wine.available === false}
            onPress={() => {
              add(wine, qty);
              onClose();
            }}
            accessibilityRole="button"
          >
            <Text style={styles.addButtonText}>
              {wine.available === false ? 'Agotado' : 'Agregar'}
            </Text>
            {wine.available !== false && (
              <Text style={styles.addButtonPrice}>{formatCOP(wine.price * qty)}</Text>
            )}
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.ground,
  },
  imageWrap: {
    height: 380,
    backgroundColor: colors.wineDeep,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  imageShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(61, 22, 27, 0.12)',
  },
  closeButton: {
    position: 'absolute',
    left: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(250, 249, 246, 0.95)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
  sheet: {
    marginTop: -28,
    backgroundColor: colors.ground,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 26,
  },
  category: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.goldInk,
    letterSpacing: 0.3,
  },
  name: {
    fontFamily: fonts.display,
    fontSize: 30,
    lineHeight: 36,
    color: colors.ink,
    marginTop: 6,
    letterSpacing: -0.3,
  },
  price: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.wine,
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  facts: {
    flexDirection: 'row',
    marginTop: 22,
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 14,
  },
  fact: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  factDivider: {
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
  },
  factValue: {
    fontFamily: fonts.displaySemi,
    fontSize: 16,
    color: colors.ink,
    textAlign: 'center',
  },
  factLabel: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 3,
  },
  description: {
    fontSize: 15,
    lineHeight: 23,
    color: colors.inkSoft,
    marginTop: 22,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.ink,
    marginTop: 30,
    marginBottom: 10,
  },
  notes: {
    borderTopWidth: 1,
    borderTopColor: colors.gold,
  },
  noteRow: {
    flexDirection: 'row',
    paddingVertical: 14,
    gap: 14,
  },
  noteDivider: {
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  noteLabel: {
    width: 64,
    fontSize: 13,
    fontWeight: '700',
    color: colors.wine,
    paddingTop: 1,
  },
  noteValue: {
    flex: 1,
    fontSize: 15,
    lineHeight: 21,
    color: colors.ink,
  },
  pairing: {
    marginTop: 18,
    backgroundColor: colors.wineTint,
    borderRadius: 16,
    padding: 16,
  },
  pairingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 6,
  },
  pairingTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.wine,
  },
  pairingText: {
    fontSize: 15,
    lineHeight: 21,
    color: colors.inkSoft,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 14,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  qtySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ground,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  qtyButton: {
    width: 44,
    height: 44,
    borderRadius: 11,
    backgroundColor: colors.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyButtonDisabled: {
    opacity: 0.4,
  },
  qtyText: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
    minWidth: 26,
    textAlign: 'center',
    fontVariant: ['tabular-nums'],
  },
  addButton: {
    flex: 1,
    height: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    backgroundColor: colors.wine,
    borderRadius: 14,
  },
  addButtonText: {
    color: colors.cream,
    fontSize: 16,
    fontWeight: '700',
  },
  addButtonPrice: {
    fontFamily: fonts.display,
    color: colors.cream,
    fontSize: 17,
    fontVariant: ['tabular-nums'],
  },
});
