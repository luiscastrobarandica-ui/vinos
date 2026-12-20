import { View, Text, StyleSheet } from 'react-native';
import { Truck, Gift, Clock, MessageCircle } from 'lucide-react-native';
import { colors } from '@/constants/theme';
import { FREE_SHIPPING_THRESHOLD } from '@/constants/config';
import { formatCOP } from '@/context/CartContext';
import { useIsWide, CONTENT_MAX } from '@/hooks/useLayout';

// Franja oscura con los beneficios de la tienda.
// Solo dice cosas que son ciertas de la tienda (ver PRODUCT.md).
const BENEFITS = [
  { Icon: Truck, title: 'Domicilio en la ciudad', detail: 'Solo dentro de la ciudad' },
  {
    Icon: Gift,
    title: 'Envío gratis',
    detail: `compras desde ${formatCOP(FREE_SHIPPING_THRESHOLD)}`,
    highlight: true,
  },
  { Icon: Clock, title: 'Entrega hoy', detail: 'pidiendo antes de las 8 p. m.' },
  { Icon: MessageCircle, title: 'Pedido por WhatsApp', detail: 'confirmamos por chat' },
];

export default function BenefitsStrip() {
  const wide = useIsWide();

  return (
    <View style={styles.strip}>
      <View style={[styles.inner, wide ? styles.innerWide : styles.innerNarrow]}>
        {BENEFITS.map(({ Icon, title, detail, highlight }, i) => (
          <View
            key={title}
            style={[
              styles.item,
              wide ? styles.itemWide : styles.itemNarrow,
              wide && i > 0 && styles.itemDivider,
            ]}
          >
            <Icon size={wide ? 30 : 24} color={colors.gold} strokeWidth={1.6} />
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{title}</Text>
              <Text style={[styles.detail, highlight && styles.detailHighlight]}>
                {detail}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  strip: {
    backgroundColor: colors.nightRaised,
  },
  inner: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  innerWide: {
    width: '100%',
    maxWidth: CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 32,
    paddingVertical: 18,
  },
  innerNarrow: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  itemWide: {
    flex: 1,
    paddingHorizontal: 20,
  },
  itemNarrow: {
    width: '50%',
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  itemDivider: {
    borderLeftWidth: 1,
    borderLeftColor: colors.nightLine,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.cream,
  },
  detail: {
    fontSize: 13,
    color: colors.creamMuted,
    marginTop: 1,
  },
  detailHighlight: {
    color: colors.gold,
  },
});
