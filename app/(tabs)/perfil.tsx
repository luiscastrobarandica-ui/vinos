import { View, Text, ScrollView, StyleSheet, Linking, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Clock,
  Phone,
  ShieldCheck,
  MapPin,
  MessageCircle,
  Settings,
} from 'lucide-react-native';
import { router, type Href } from 'expo-router';
import {
  WHATSAPP_NUMBER,
  FREE_SHIPPING_THRESHOLD,
  BRAND_NAME,
} from '@/constants/config';
import { formatCOP } from '@/context/CartContext';
import { colors, fonts } from '@/constants/theme';
import OrderHistory from '@/components/OrderHistory';

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safe} edges={[]}>
      <ScrollView contentContainerStyle={styles.scroll} bounces={false}>
        <View style={styles.header}>
          <Text style={styles.brand}>Contacto</Text>
          <Text style={styles.subtitle}>
            Horarios, cobertura y tus pedidos anteriores.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Clock size={18} color={colors.wine} />
            <Text style={styles.cardTitle}>Horarios de domicilio</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Lunes a viernes</Text>
            <Text style={styles.infoValue}>4:00 p. m. – 10:00 p. m.</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Sábados y domingos</Text>
            <Text style={styles.infoValue}>2:00 p. m. – 10:00 p. m.</Text>
          </View>
          <Text style={styles.note}>
            Pedidos después de las 8:00 p. m. se entregan al día siguiente.
          </Text>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Phone size={18} color={colors.wine} />
            <Text style={styles.cardTitle}>Contacto</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>WhatsApp</Text>
            <Text style={styles.infoValue}>+{WHATSAPP_NUMBER}</Text>
          </View>

          <TouchableOpacity
            style={styles.contactButton}
            onPress={() =>
              Linking.openURL(`https://wa.me/${WHATSAPP_NUMBER}`).catch(
                () => undefined
              )
            }
          >
            <MessageCircle size={16} color="#FFFFFF" />
            <Text style={styles.contactButtonText}>Escríbenos</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MapPin size={18} color={colors.wine} />
            <Text style={styles.cardTitle}>Zona de cobertura</Text>
          </View>
          <Text style={styles.note}>
            Solo vendemos a domicilio y únicamente dentro de la ciudad. No
            hacemos envíos a otros municipios ni tenemos recogida en tienda.
          </Text>
          <Text style={styles.note}>
            Envío gratis en pedidos desde {formatCOP(FREE_SHIPPING_THRESHOLD)}.
          </Text>
        </View>

        <OrderHistory />

        <View style={[styles.card, styles.ageCard]}>
          <View style={styles.cardHeader}>
            <ShieldCheck size={18} color={colors.wine} />
            <Text style={styles.cardTitle}>Verificación de edad</Text>
          </View>
          <Text style={styles.note}>
            La venta de bebidas alcohólicas está prohibida para menores de 18
            años. Al usar {BRAND_NAME} confirmas que eres mayor de edad y que
            cumplirás la ley vigente de tu país.
          </Text>
          <Text style={styles.note}>
            El exceso de alcohol es perjudicial para la salud.
          </Text>
        </View>

        <Text style={styles.version}>{BRAND_NAME} · v1.0.0</Text>
        <TouchableOpacity
          onPress={() => router.push('/admin' as Href)}
          style={styles.adminLink}
          accessibilityRole="link"
        >
          <Settings size={14} color={colors.muted} />
          <Text style={styles.adminLinkText}>Administrar tienda</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  adminLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    alignSelf: 'center',
    paddingHorizontal: 16,
    height: 44,
  },
  adminLinkText: {
    fontSize: 13,
    color: colors.muted,
    textDecorationLine: 'underline',
  },
  safe: {
    flex: 1,
    backgroundColor: '#FAF9F6',
  },
  scroll: {
    paddingBottom: 40,
    width: '100%',
    maxWidth: 760, // en computadora el contenido no se estira de lado a lado
    alignSelf: 'center',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 8,
  },
  brand: {
    fontFamily: fonts.displaySemi,
    fontSize: 30,
    color: colors.ink,
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 4,
  },
  card: {
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#EDEBE6',
    padding: 16,
  },
  ageCard: {
    backgroundColor: '#FDFBF7',
    borderColor: '#E7DCC3',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  cardTitle: {
    fontFamily: fonts.display,
    fontSize: 18,
    color: colors.ink,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  infoLabel: {
    fontSize: 14,
    color: '#78716C',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1C1917',
  },
  note: {
    fontSize: 13,
    color: '#78716C',
    lineHeight: 19,
    marginTop: 6,
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#722F37',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 12,
  },
  contactButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#A8A29E',
    marginTop: 24,
  },
});
