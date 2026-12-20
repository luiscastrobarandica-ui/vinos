import { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  ChevronDown,
  ChevronUp,
  Package,
  Trash2,
} from 'lucide-react-native';
import { useOrderHistory, OrderRecord } from '@/context/OrderHistoryContext';
import { formatCOP } from '@/context/CartContext';

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function OrderCard({ order }: { order: OrderRecord }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <View style={styles.orderCard}>
      <TouchableOpacity
        style={styles.orderHeader}
        onPress={() => setExpanded((e) => !e)}
        activeOpacity={0.8}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <View style={styles.orderTitleRow}>
            <Package size={15} color="#722F37" />
            <Text style={styles.orderTitle}>
              Pedido · {formatDate(order.createdAt)}
            </Text>
          </View>
          <Text style={styles.orderSummary}>
            {order.items.reduce((acc, it) => acc + it.qty, 0)} vinos ·{' '}
            {formatCOP(order.total)}
          </Text>
        </View>
        {expanded ? (
          <ChevronUp size={18} color="#78716C" />
        ) : (
          <ChevronDown size={18} color="#78716C" />
        )}
      </TouchableOpacity>

      {expanded && (
        <View style={styles.orderBody}>
          {order.items.map((it, idx) => (
            <View
              key={it.wineId}
              style={[
                styles.orderItemRow,
                idx < order.items.length - 1 && {
                  borderBottomWidth: 1,
                  borderBottomColor: '#F1EEE8',
                },
              ]}
            >
              <Text style={styles.orderItemQty}>{it.qty} x</Text>
              <Text style={styles.orderItemName} numberOfLines={1}>
                {it.name} ({it.grape} {it.year})
              </Text>
              <Text style={styles.orderItemPrice}>
                {formatCOP(it.qty * it.unitPrice)}
              </Text>
            </View>
          ))}

          <View style={styles.orderTotals}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Subtotal</Text>
              <Text style={styles.totalValue}>{formatCOP(order.subtotal)}</Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Domicilio</Text>
              <Text style={styles.totalValue}>
                {order.shipping === 0 ? 'Gratis' : formatCOP(order.shipping)}
              </Text>
            </View>
            <View style={styles.totalRow}>
              <Text style={[styles.totalLabel, { fontWeight: '700' }]}>
                Total
              </Text>
              <Text style={[styles.totalValue, { fontWeight: '700' }]}>
                {formatCOP(order.total)}
              </Text>
            </View>
          </View>

          <View style={styles.deliveryInfo}>
            <Text style={styles.deliveryLabel}>Entrega</Text>
            <Text style={styles.deliveryText}>
              {order.customerName} · {order.phone}
            </Text>
            <Text style={styles.deliveryText}>
              {order.address}
              {order.neighborhood ? ` — ${order.neighborhood}` : ''}
            </Text>
            <Text style={styles.deliveryText}>{order.paymentMethod}</Text>
            {order.notes ? (
              <Text style={styles.deliveryText}>Notas: {order.notes}</Text>
            ) : null}
          </View>
        </View>
      )}
    </View>
  );
}

export default function OrderHistory() {
  const { orders, clearOrders } = useOrderHistory();
  const [confirming, setConfirming] = useState(false);

  if (orders.length === 0) {
    return (
      <View style={[styles.card, styles.emptyCard]}>
        <Package size={28} color="#C5A059" />
        <Text style={styles.emptyTitle}>Aún no tienes pedidos</Text>
        <Text style={styles.emptyText}>
          Cuando hagas un pedido por WhatsApp aparecerá aquí.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.sectionTitle}>
          Historial de pedidos ({orders.length})
        </Text>
        {confirming ? (
          <View style={styles.confirmRow}>
            <TouchableOpacity
              onPress={() => setConfirming(false)}
              style={styles.clearButton}
            >
              <Text style={styles.cancelText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                clearOrders();
                setConfirming(false);
              }}
              style={[styles.clearButton, styles.confirmButton]}
            >
              <Text style={styles.confirmText}>Sí, borrar todo</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity
            onPress={() => setConfirming(true)}
            style={styles.clearButton}
          >
            <Trash2 size={15} color="#B91C1C" />
            <Text style={styles.clearText}>Borrar</Text>
          </TouchableOpacity>
        )}
      </View>
      {orders.map((order) => (
        <OrderCard key={order.id} order={order} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1C1917',
  },
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    padding: 4,
  },
  clearText: {
    fontSize: 13,
    color: '#B91C1C',
    fontWeight: '600',
  },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cancelText: {
    fontSize: 13,
    color: '#78716C',
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#B91C1C',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  confirmText: {
    fontSize: 13,
    color: '#FFFFFF',
    fontWeight: '700',
  },
  card: {
    marginHorizontal: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDEBE6',
  },
  emptyCard: {
    padding: 20,
    alignItems: 'center',
    gap: 6,
    marginHorizontal: 20,
    marginTop: 16,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1C1917',
  },
  emptyText: {
    fontSize: 13,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 18,
  },
  orderCard: {
    marginHorizontal: 20,
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    overflow: 'hidden',
  },
  orderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 10,
  },
  orderTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
    flexShrink: 1,
  },
  orderSummary: {
    fontSize: 13,
    color: '#78716C',
  },
  orderBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
  },
  orderItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
  },
  orderItemQty: {
    fontSize: 13,
    fontWeight: '600',
    color: '#722F37',
    minWidth: 26,
  },
  orderItemName: {
    flex: 1,
    fontSize: 13,
    color: '#1C1917',
  },
  orderItemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1C1917',
  },
  orderTotals: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#F1EEE8',
    gap: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  totalLabel: {
    fontSize: 13,
    color: '#78716C',
  },
  totalValue: {
    fontSize: 13,
    color: '#1C1917',
  },
  deliveryInfo: {
    marginTop: 10,
    backgroundColor: '#FAF9F6',
    borderRadius: 10,
    padding: 10,
    gap: 2,
  },
  deliveryLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#722F37',
    marginBottom: 2,
  },
  deliveryText: {
    fontSize: 12,
    color: '#44403C',
    lineHeight: 17,
  },
});
