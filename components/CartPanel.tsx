import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import {
  ShoppingCart,
  Minus,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
  MessageCircle,
} from 'lucide-react-native';
import { useCart, formatCOP } from '@/context/CartContext';
import { colors, fonts } from '@/constants/theme';
import { DELIVERY_FEE, FREE_SHIPPING_THRESHOLD } from '@/constants/config';

// Carrito resumido que aparece al lado de los vinos en computadora.
// "Finalizar pedido" lleva a la pantalla del carrito, donde están los datos de entrega.
export default function CartPanel() {
  const { items, getWine, subtotal, count, setQty, remove } = useCart();
  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const total = subtotal + shipping;

  return (
    <View style={styles.panel}>
      <View style={styles.header}>
        <ShoppingCart size={22} color={colors.ink} strokeWidth={2} />
        <Text style={styles.title}>Tu Carrito ({count})</Text>
      </View>

      {items.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            Aún no has agregado vinos. Toca “Agregar al carrito” en el que más te
            guste.
          </Text>
        </View>
      ) : (
        <>
          {items.map((it) => {
            const wine = getWine(it.wineId);
            if (!wine) return null;
            return (
              <View key={it.wineId} style={styles.item}>
                <Image source={{ uri: wine.image }} style={styles.itemImage} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {wine.name}
                  </Text>
                  <Text style={styles.itemPrice}>{formatCOP(wine.price)}</Text>
                  <View style={styles.itemControls}>
                    <View style={styles.stepper}>
                      <Pressable
                        onPress={() => setQty(it.wineId, it.qty - 1)}
                        style={styles.stepButton}
                        accessibilityLabel={`Quitar una botella de ${wine.name}`}
                      >
                        <Minus size={14} color={colors.ink} strokeWidth={2.5} />
                      </Pressable>
                      <Text style={styles.stepValue}>{it.qty}</Text>
                      <Pressable
                        onPress={() => setQty(it.wineId, it.qty + 1)}
                        style={styles.stepButton}
                        accessibilityLabel={`Agregar una botella de ${wine.name}`}
                      >
                        <Plus size={14} color={colors.ink} strokeWidth={2.5} />
                      </Pressable>
                    </View>
                    <Pressable
                      onPress={() => remove(it.wineId)}
                      hitSlop={8}
                      accessibilityLabel={`Quitar ${wine.name} del carrito`}
                    >
                      <Trash2 size={18} color={colors.wine} />
                    </Pressable>
                  </View>
                </View>
              </View>
            );
          })}

          <View style={styles.summary}>
            <View style={styles.row}>
              <Text style={styles.label}>Subtotal</Text>
              <Text style={styles.value}>{formatCOP(subtotal)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Domicilio</Text>
              <Text style={styles.value}>{formatCOP(shipping)}</Text>
            </View>
            {shipping === 0 ? (
              <View style={styles.freeRow}>
                <CheckCircle2 size={15} color={colors.success} />
                <Text style={styles.freeText}>¡Envío gratis!</Text>
              </View>
            ) : (
              <Text style={styles.hint}>
                Agrega {formatCOP(FREE_SHIPPING_THRESHOLD - subtotal)} más para
                envío gratis
              </Text>
            )}
            <View style={[styles.row, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalValue}>{formatCOP(total)}</Text>
            </View>
          </View>

          <Pressable
            onPress={() => router.navigate('/carrito')}
            style={({ pressed }) => [styles.checkout, pressed && { opacity: 0.9 }]}
            accessibilityRole="button"
          >
            <Text style={styles.checkoutText}>Finalizar pedido</Text>
            <ArrowRight size={18} color={colors.cream} strokeWidth={2.25} />
          </Pressable>
          <View style={styles.whatsRow}>
            <MessageCircle size={16} color={colors.success} />
            <Text style={styles.whatsText}>El pedido se envía por WhatsApp</Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.night,
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    padding: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.ink,
  },
  empty: {
    paddingVertical: 24,
  },
  emptyText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  item: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.lineSoft,
  },
  itemImage: {
    width: 52,
    height: 76,
    borderRadius: 6,
    backgroundColor: colors.lineSoft,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.ink,
  },
  itemPrice: {
    fontSize: 15,
    color: colors.inkSoft,
    marginTop: 2,
    fontVariant: ['tabular-nums'],
  },
  itemControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 6,
  },
  stepButton: {
    width: 32,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepValue: {
    minWidth: 28,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    color: colors.ink,
  },
  summary: {
    paddingTop: 14,
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 15,
    color: colors.inkSoft,
  },
  value: {
    fontSize: 15,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  freeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  freeText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.success,
  },
  hint: {
    fontSize: 13,
    color: colors.wine,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 12,
    marginTop: 6,
  },
  totalLabel: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.ink,
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.ink,
    fontVariant: ['tabular-nums'],
  },
  checkout: {
    marginTop: 16,
    height: 48,
    borderRadius: 8,
    backgroundColor: colors.wine,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  checkoutText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.cream,
  },
  whatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  whatsText: {
    fontSize: 13,
    color: colors.inkSoft,
  },
});
