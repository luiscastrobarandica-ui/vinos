import { useEffect, useRef, useState } from 'react';
import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { ShoppingCart, Check } from 'lucide-react-native';
import { Wine } from '@/types/wine';
import { useCart, formatCOP } from '@/context/CartContext';
import { colors, fonts } from '@/constants/theme';

interface Props {
  wine: Wine;
  onPress: (wine: Wine) => void;
}

export default function WineCard({ wine, onPress }: Props) {
  const { add, items } = useCart();
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inCart = items.find((it) => it.wineId === wine.id)?.qty ?? 0;
  const onSale = !!wine.originalPrice && wine.originalPrice > wine.price;
  const soldOut = wine.available === false;

  // Limpia el temporizador si la tarjeta desaparece (p. ej. al filtrar)
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const handleAdd = () => {
    add(wine, 1);
    setJustAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <View style={styles.card}>
      {/* Tocar la foto o el nombre abre el detalle */}
      <Pressable
        style={({ pressed }) => [styles.info, pressed && { opacity: 0.9 }]}
        onPress={() => onPress(wine)}
        accessibilityRole="button"
        accessibilityLabel={`${wine.name}, ${formatCOP(wine.price)}. Ver detalle`}
      >
        <View style={styles.imageWrap}>
          <Image source={{ uri: wine.image }} style={styles.image} />
          {soldOut && (
            <View style={styles.soldOutShade}>
              <Text style={styles.soldOutText}>Agotado</Text>
            </View>
          )}
          {onSale && !soldOut && (
            <View style={styles.saleBadge}>
              <Text style={styles.saleText}>Oferta</Text>
            </View>
          )}
          {inCart > 0 && (
            <View style={styles.inCart}>
              <Text style={styles.inCartText}>{inCart} en carrito</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <Text style={styles.name} numberOfLines={2}>
            {wine.name}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {wine.grape} • {wine.category}
          </Text>
          <Text style={styles.description} numberOfLines={2}>
            {wine.description}
          </Text>
          <View style={styles.priceRow}>
            <Text style={styles.price}>{formatCOP(wine.price)}</Text>
            {onSale && (
              <Text style={styles.oldPrice}>{formatCOP(wine.originalPrice!)}</Text>
            )}
          </View>
        </View>
      </Pressable>

      <Pressable
        style={({ pressed }) => [
          styles.addButton,
          justAdded && styles.addButtonDone,
          soldOut && styles.addButtonSoldOut,
          pressed && { opacity: 0.88 },
        ]}
        onPress={handleAdd}
        disabled={soldOut}
        accessibilityRole="button"
        accessibilityLabel={`Agregar ${wine.name} al carrito`}
      >
        {justAdded ? (
          <Check size={17} color={colors.cream} strokeWidth={2.5} />
        ) : (
          <ShoppingCart size={17} color={colors.cream} strokeWidth={2} />
        )}
        <Text style={styles.addText}>
          {soldOut ? 'Agotado' : justAdded ? '¡Agregado!' : 'Agregar al carrito'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.night,
    shadowOpacity: 0.07,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
    padding: 8,
  },
  info: {
    flex: 1,
  },
  imageWrap: {
    borderRadius: 10,
    overflow: 'hidden',
    backgroundColor: colors.lineSoft,
  },
  image: {
    width: '100%',
    aspectRatio: 0.95,
  },
  saleBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.danger,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  saleText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  inCart: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    backgroundColor: 'rgba(23, 18, 19, 0.82)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  inCartText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.cream,
  },
  body: {
    paddingHorizontal: 6,
    paddingTop: 12,
    paddingBottom: 4,
    flex: 1,
  },
  name: {
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    color: colors.ink,
  },
  meta: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 3,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
    marginTop: 8,
    minHeight: 36,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
    marginTop: 10,
  },
  price: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.wine,
    fontVariant: ['tabular-nums'],
  },
  oldPrice: {
    fontSize: 13,
    color: colors.faint,
    textDecorationLine: 'line-through',
  },
  addButton: {
    marginTop: 10,
    height: 42,
    borderRadius: 8,
    backgroundColor: colors.wine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  addButtonSoldOut: {
    backgroundColor: colors.faint,
  },
  soldOutShade: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(23, 18, 19, 0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  soldOutText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  addButtonDone: {
    backgroundColor: colors.success,
  },
  addText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: colors.cream,
  },
});
