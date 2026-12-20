import { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
  Truck,
  Check,
  Send,
  MapPin,
} from 'lucide-react-native';
import { Linking } from 'react-native';
import {
  useCart,
  formatCOP,
} from '@/context/CartContext';
import { useOrderHistory } from '@/context/OrderHistoryContext';
import {
  WHATSAPP_NUMBER,
  BRAND_NAME,
  FREE_SHIPPING_THRESHOLD,
  DELIVERY_FEE,
} from '@/constants/config';
import { colors, fonts } from '@/constants/theme';
import {
  loadDeliveryProfile,
  saveDeliveryProfile,
  clearDeliveryProfile,
} from '@/context/deliveryProfile';
import TransferInfo from '@/components/TransferInfo';

const PAYMENT_METHODS = [
  { id: 'efectivo', label: 'Efectivo contra entrega' },
  { id: 'nequi', label: 'Nequi / Transferencia' },
  { id: 'datafono', label: 'Datáfono' },
];

export default function CartScreen() {
  const { items, getWine, subtotal, setQty, remove, clear } = useCart();
  const { addOrder } = useOrderHistory();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [payment, setPayment] = useState('efectivo');
  const [notes, setNotes] = useState('');
  // Pago en efectivo: con cuánto paga el cliente (solo dígitos) o si paga exacto
  const [cashAmount, setCashAmount] = useState('');
  const [cashExact, setCashExact] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  // Al abrir la app, rellenamos el formulario con los datos del último pedido
  useEffect(() => {
    let active = true;
    loadDeliveryProfile().then((profile) => {
      if (!active || !profile) return;
      setName((v) => v || profile.name);
      setPhone((v) => v || profile.phone);
      setAddress((v) => v || profile.address);
      setNeighborhood((v) => v || profile.neighborhood);
      setPayment(profile.payment);
      setHasSaved(true);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleForgetData = async () => {
    await clearDeliveryProfile();
    setName('');
    setPhone('');
    setAddress('');
    setNeighborhood('');
    setPayment('efectivo');
    setHasSaved(false);
  };

  // Si el cliente vuelve a agregar vinos, ocultamos el mensaje de "enviado"
  useEffect(() => {
    if (items.length > 0) setSent(false);
  }, [items.length]);

  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : DELIVERY_FEE;
  const total = subtotal + shipping;

  const isCash = payment === 'efectivo';
  const cashValue = Number(cashAmount) || 0;
  const change = cashValue - total; // vueltas que hay que llevar

  const validate = () => {
    const errs: string[] = [];
    if (name.trim().length < 3) errs.push('Ingresa tu nombre completo.');
    // Cuenta solo los dígitos (los espacios o guiones no cuentan)
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 13)
      errs.push('Ingresa un teléfono válido.');
    if (address.trim().length < 5) errs.push('Ingresa tu dirección.');
    if (neighborhood.trim().length < 3)
      errs.push('Ingresa tu barrio o referencia.');
    if (isCash && !cashExact) {
      if (cashValue === 0)
        errs.push('Dinos con cuánto vas a pagar, o marca "Pago exacto".');
      else if (cashValue < total)
        errs.push(`El billete debe ser de al menos ${formatCOP(total)}.`);
    }
    return errs;
  };

  const handleWhatsApp = async () => {
    const errs = validate();
    setErrors(errs);
    setSendError(false);
    if (errs.length > 0 || items.length === 0) return;

    const baseLabel =
      PAYMENT_METHODS.find((p) => p.id === payment)?.label ?? payment;
    // En efectivo agregamos con cuánto paga y cuántas vueltas llevar
    const cashDetail = !isCash
      ? ''
      : cashExact || change === 0
        ? ' (paga con el valor exacto, no necesita vueltas)'
        : ` (paga con ${formatCOP(cashValue)} — llevar vueltas: ${formatCOP(change)})`;
    const transferDetail =
      payment === 'nequi' ? ' (envío el comprobante por este chat)' : '';
    const paymentLabel = baseLabel + cashDetail + transferDetail;

    const lines = items
      .map((it) => {
        const wine = getWine(it.wineId);
        if (!wine) return null;
        return `• ${it.qty} x ${wine.name} (${wine.grape} ${wine.year}) — ${formatCOP(wine.price * it.qty)}`;
      })
      .filter(Boolean)
      .join('\n');

    const message = [
      `Hola ${BRAND_NAME}, quiero hacer un pedido:`,
      '',
      lines,
      '',
      `Subtotal: ${formatCOP(subtotal)}`,
      `Domicilio: ${shipping === 0 ? 'Gratis' : formatCOP(shipping)}`,
      `Total: ${formatCOP(total)}`,
      '',
      'Datos de entrega:',
      `Nombre: ${name.trim()}`,
      `Teléfono: ${phone.trim()}`,
      `Dirección: ${address.trim()}${neighborhood ? ` — Barrio: ${neighborhood.trim()}` : ''}`,
      `Método de pago: ${paymentLabel}`,
      notes.trim() ? `Notas: ${notes.trim()}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    const record = {
      id: `${Date.now()}`,
      createdAt: Date.now(),
      customerName: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      neighborhood: neighborhood.trim(),
      paymentMethod: paymentLabel,
      notes: notes.trim(),
      items: items.flatMap((it) => {
        const wine = getWine(it.wineId);
        if (!wine) return [];
        return [
          {
            wineId: wine.id,
            name: wine.name,
            grape: wine.grape,
            year: wine.year,
            qty: it.qty,
            unitPrice: wine.price,
          },
        ];
      }),
      subtotal,
      shipping,
      total,
    };

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    // Primero abrimos WhatsApp; solo si funciona guardamos el pedido y
    // vaciamos el carrito (así el cliente no pierde su pedido si falla).
    try {
      await Linking.openURL(url);
    } catch {
      setSendError(true);
      return;
    }
    addOrder(record);
    // Recordamos los datos de entrega para el próximo pedido (solo en este celular)
    await saveDeliveryProfile({
      name: name.trim(),
      phone: phone.trim(),
      address: address.trim(),
      neighborhood: neighborhood.trim(),
      payment,
    });
    setHasSaved(true);
    clear();
    setNotes('');
    setCashAmount('');
    setCashExact(false);
    setSent(true);
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.safe} edges={[]}>
        <View style={styles.empty}>
          {sent ? (
            <>
              <View style={styles.successIcon}>
                <Check size={30} color="#FFFFFF" />
              </View>
              <Text style={styles.emptyTitle}>¡Pedido enviado!</Text>
              <Text style={styles.emptyText}>
                Termina de enviar el mensaje en WhatsApp y te confirmaremos tu
                pedido. Puedes verlo en Perfil → Historial.
              </Text>
            </>
          ) : (
            <>
              <ShoppingBag size={44} color="#C5A059" />
              <Text style={styles.emptyTitle}>Tu carrito está vacío</Text>
              <Text style={styles.emptyText}>
                Explora el catálogo y agrega tus vinos favoritos.
              </Text>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ScrollView
        contentContainerStyle={[
          styles.scroll,
          // deja espacio extra para que los errores no tapen el formulario
          (errors.length > 0 || sendError) && {
            paddingBottom: 150 + (errors.length + (sendError ? 1 : 0)) * 22,
          },
        ]}
        bounces={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Tu pedido</Text>
          <Text style={styles.subtitle}>
            {items.length} {items.length === 1 ? 'producto' : 'productos'} en el carrito
          </Text>
        </View>

        <View style={styles.itemsCard}>
          {items.map((it, idx) => {
            const wine = getWine(it.wineId);
            if (!wine) return null;
            return (
              <View
                key={it.wineId}
                style={[
                  styles.itemRow,
                  idx < items.length - 1 && { borderBottomWidth: 1, borderBottomColor: '#F1EEE8' },
                ]}
              >
                <Image source={{ uri: wine.image }} style={styles.itemImage} />
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={styles.itemName} numberOfLines={2}>
                    {wine.name}
                  </Text>
                  <Text style={styles.itemSub}>
                    {wine.grape} · {wine.year}
                  </Text>
                  <Text style={styles.itemPrice}>
                    {formatCOP(wine.price * it.qty)}
                  </Text>
                </View>
                <View style={styles.itemActions}>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => setQty(it.wineId, it.qty - 1)}
                    >
                      <Minus size={14} color="#1C1917" />
                    </TouchableOpacity>
                    <Text style={styles.qtyValue}>{it.qty}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => setQty(it.wineId, it.qty + 1)}
                    >
                      <Plus size={14} color="#1C1917" />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    onPress={() => remove(it.wineId)}
                    style={styles.deleteBtn}
                  >
                    <Trash2 size={16} color="#B91C1C" />
                  </TouchableOpacity>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>{formatCOP(subtotal)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Domicilio</Text>
            <Text style={styles.summaryValue}>
              {shipping === 0 ? 'Gratis' : formatCOP(shipping)}
            </Text>
          </View>
          {shipping > 0 && (
            <View style={styles.freeShipHint}>
              <View style={styles.freeShipRow}>
                <Truck size={15} color={colors.wine} />
                <Text style={styles.freeShipText}>
                  Agrega {formatCOP(FREE_SHIPPING_THRESHOLD - subtotal)} más para
                  envío gratis
                </Text>
              </View>
              <View style={styles.progressTrack}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)}%`,
                    },
                  ]}
                />
              </View>
            </View>
          )}
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total</Text>
            <Text style={styles.totalValue}>{formatCOP(total)}</Text>
          </View>
        </View>

        <View style={styles.formCard}>
          <Text style={styles.sectionTitle}>Datos de entrega</Text>
          <View style={styles.cityNote}>
            <MapPin size={15} color={colors.goldInk} />
            <Text style={styles.cityNoteText}>
              Solo entregamos a domicilio dentro de la ciudad.
            </Text>
          </View>

          {hasSaved && (
            <View style={styles.savedBanner}>
              <Check size={15} color={colors.wine} strokeWidth={2.5} />
              <Text style={styles.savedText}>
                Usamos los datos de tu último pedido. Puedes cambiarlos aquí.
              </Text>
              <Pressable
                onPress={handleForgetData}
                hitSlop={8}
                accessibilityRole="button"
                accessibilityLabel="Borrar mis datos guardados"
              >
                <Text style={styles.savedForget}>Borrar</Text>
              </Pressable>
            </View>
          )}

          <Text style={styles.label}>Nombre completo</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: María Fernanda López"
            placeholderTextColor="#A8A29E"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Teléfono</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: 300 123 4567"
            placeholderTextColor="#A8A29E"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Dirección</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Carrera 45 # 12 - 34, Apto 502"
            placeholderTextColor="#A8A29E"
            value={address}
            onChangeText={setAddress}
          />

          <Text style={styles.label}>Barrio / Referencias</Text>
          <TextInput
            style={styles.input}
            placeholder="Ej: Chapinero, torre azul"
            placeholderTextColor="#A8A29E"
            value={neighborhood}
            onChangeText={setNeighborhood}
          />

          <Text style={styles.label}>Método de pago</Text>
          <View style={{ gap: 8 }}>
            {PAYMENT_METHODS.map((m) => {
              const active = payment === m.id;
              return (
                <TouchableOpacity
                  key={m.id}
                  style={[styles.paymentOption, active && styles.paymentActive]}
                  onPress={() => setPayment(m.id)}
                >
                  <View
                    style={[styles.radio, active && styles.radioActive]}
                  >
                    {active && <Check size={12} color="#FFFFFF" />}
                  </View>
                  <Text style={[styles.paymentText, active && styles.paymentTextActive]}>
                    {m.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {isCash && (
            <View style={styles.cashBox}>
              <Text style={styles.cashTitle}>¿Con cuánto vas a pagar?</Text>
              <Text style={styles.cashHelp}>
                Así el domiciliario lleva las vueltas exactas.
              </Text>

              <View style={[styles.cashInputRow, cashExact && { opacity: 0.45 }]}>
                <Text style={styles.cashPrefix}>$</Text>
                <TextInput
                  style={styles.cashInput}
                  placeholder={formatCOP(Math.ceil(total / 50000) * 50000).replace('$', '').trim()}
                  placeholderTextColor="#A8A29E"
                  value={cashValue ? cashValue.toLocaleString('es-CO') : ''}
                  onChangeText={(v) => setCashAmount(v.replace(/\D/g, '').slice(0, 9))}
                  keyboardType="number-pad"
                  editable={!cashExact}
                  accessibilityLabel="Valor del billete con el que vas a pagar"
                />
              </View>

              {/* Billetes rápidos: los más comunes por encima del total */}
              {!cashExact && (
                <View style={styles.cashChips}>
                  {[50000, 100000, 200000]
                    .map((step) => Math.ceil(total / step) * step)
                    .filter((v, i, arr) => v > 0 && arr.indexOf(v) === i)
                    .map((v) => (
                      <Pressable
                        key={v}
                        onPress={() => setCashAmount(String(v))}
                        style={[styles.cashChip, cashValue === v && styles.cashChipActive]}
                        accessibilityRole="button"
                      >
                        <Text
                          style={[
                            styles.cashChipText,
                            cashValue === v && styles.cashChipTextActive,
                          ]}
                        >
                          {formatCOP(v)}
                        </Text>
                      </Pressable>
                    ))}
                </View>
              )}

              <Pressable
                onPress={() => setCashExact((x) => !x)}
                style={styles.exactRow}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: cashExact }}
              >
                <View style={[styles.checkbox, cashExact && styles.radioActive]}>
                  {cashExact && <Check size={12} color="#FFFFFF" />}
                </View>
                <Text style={styles.exactText}>
                  Pago exacto ({formatCOP(total)}), no necesito vueltas
                </Text>
              </Pressable>

              {!cashExact && cashValue > 0 && (
                <Text style={[styles.changeText, change < 0 && styles.changeError]}>
                  {change < 0
                    ? `Faltan ${formatCOP(-change)} para cubrir el total.`
                    : change === 0
                      ? 'Pagas exacto, sin vueltas.'
                      : `Te llevamos ${formatCOP(change)} de vueltas.`}
                </Text>
              )}
            </View>
          )}

          {payment === 'nequi' && <TransferInfo total={total} />}

          <Text style={styles.label}>Notas adicionales</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            placeholder="Ej: dejar en portería, llamar al llegar..."
            placeholderTextColor="#A8A29E"
            value={notes}
            onChangeText={setNotes}
            multiline
            numberOfLines={3}
          />
        </View>

      </ScrollView>

      <View style={styles.footer}>
        {(errors.length > 0 || sendError) && (
          <View style={styles.errorCard}>
            {errors.map((e) => (
              <Text key={e} style={styles.errorText}>
                • {e}
              </Text>
            ))}
            {sendError && (
              <Text style={styles.errorText}>
                • No se pudo abrir WhatsApp. Verifica que esté instalado.
              </Text>
            )}
          </View>
        )}
        <Pressable
          style={({ pressed }) => [
            styles.orderButton,
            pressed && { opacity: 0.9 },
          ]}
          onPress={handleWhatsApp}
        >
          <Send size={18} color="#FFFFFF" />
          <Text style={styles.orderButtonText}>
            Pedir por WhatsApp · {formatCOP(total)}
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  scroll: {
    paddingBottom: 130,
    width: '100%',
    maxWidth: 760, // en computadora el contenido no se estira de lado a lado
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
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
  itemsCard: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    padding: 14,
  },
  itemRow: {
    flexDirection: 'row',
    gap: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  itemImage: {
    width: 56,
    height: 72,
    borderRadius: 8,
    backgroundColor: '#F1EEE8',
  },
  itemName: {
    fontFamily: fonts.displaySemi,
    fontSize: 15,
    color: colors.ink,
  },
  itemSub: {
    fontSize: 12,
    color: '#78716C',
  },
  itemPrice: {
    fontFamily: fonts.display,
    fontSize: 15,
    color: colors.wine,
    marginTop: 4,
    fontVariant: ['tabular-nums'],
  },
  itemActions: {
    alignItems: 'flex-end',
    gap: 8,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    backgroundColor: '#FAF9F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#1C1917',
    minWidth: 20,
    textAlign: 'center',
  },
  deleteBtn: {
    padding: 4,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    padding: 16,
    gap: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: 14,
    color: '#78716C',
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
  },
  freeShipHint: {
    backgroundColor: colors.wineTint,
    padding: 12,
    borderRadius: 12,
    gap: 10,
  },
  freeShipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  freeShipText: {
    fontSize: 13,
    color: colors.wine,
    flex: 1,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(114, 47, 55, 0.14)',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: colors.wine,
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#F1EEE8',
    paddingTop: 10,
    marginTop: 4,
  },
  totalLabel: {
    fontFamily: fonts.display,
    fontSize: 19,
    color: colors.ink,
  },
  totalValue: {
    fontFamily: fonts.display,
    fontSize: 22,
    color: colors.wine,
    fontVariant: ['tabular-nums'],
  },
  formCard: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    padding: 16,
  },
  sectionTitle: {
    fontFamily: fonts.display,
    fontSize: 21,
    color: colors.ink,
    marginBottom: 6,
  },
  cityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  cityNoteText: {
    flex: 1,
    fontSize: 13,
    color: colors.goldInk,
  },
  savedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    backgroundColor: colors.wineTint,
  },
  savedText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: colors.inkSoft,
  },
  savedForget: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.wine,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#44403C',
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#EDEBE6',
    backgroundColor: '#FAF9F6',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1C1917',
  },
  textArea: {
    height: 80,
    paddingTop: 10,
    textAlignVertical: 'top',
  },
  cashBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 12,
    backgroundColor: colors.wineTint,
    gap: 8,
  },
  cashTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.ink,
  },
  cashHelp: {
    fontSize: 13,
    color: colors.inkSoft,
    marginTop: -4,
  },
  cashInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 48,
  },
  cashPrefix: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.muted,
    marginRight: 6,
  },
  cashInput: {
    flex: 1,
    height: '100%',
    fontSize: 17,
    fontWeight: '600',
    color: colors.ink,
  },
  cashChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cashChip: {
    paddingHorizontal: 14,
    height: 36,
    justifyContent: 'center',
    borderRadius: 999,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
  },
  cashChipActive: {
    backgroundColor: colors.wine,
    borderColor: colors.wine,
  },
  cashChipText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.inkSoft,
  },
  cashChipTextActive: {
    color: colors.cream,
  },
  exactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 40,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: colors.faint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exactText: {
    flex: 1,
    fontSize: 14,
    color: colors.ink,
  },
  changeText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.success,
  },
  changeError: {
    color: colors.danger,
  },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    borderRadius: 12,
    padding: 12,
    backgroundColor: '#FAF9F6',
  },
  paymentActive: {
    borderColor: '#722F37',
    backgroundColor: '#FDF7F5',
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#D6D3D1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioActive: {
    borderColor: '#722F37',
    backgroundColor: '#722F37',
  },
  paymentText: {
    fontSize: 14,
    color: '#44403C',
  },
  paymentTextActive: {
    fontWeight: '600',
    color: '#722F37',
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#722F37',
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorCard: {
    width: '100%',
    maxWidth: 728,
    alignSelf: 'center',
    marginBottom: 10,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 12,
    padding: 12,
    gap: 4,
  },
  errorText: {
    fontSize: 13,
    color: '#B91C1C',
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EDEBE6',
  },
  orderButton: {
    width: '100%',
    maxWidth: 728,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#722F37',
    paddingVertical: 15,
    borderRadius: 14,
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontFamily: fonts.display,
    fontSize: 24,
    color: colors.ink,
  },
  emptyText: {
    fontSize: 14,
    color: '#78716C',
    textAlign: 'center',
    lineHeight: 20,
  },
});
