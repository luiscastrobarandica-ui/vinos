import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, usePathname } from 'expo-router';
import { Search, ShoppingCart } from 'lucide-react-native';
import BrandLogo from '@/components/BrandLogo';
import { useCart } from '@/context/CartContext';
import { useIsWide, CONTENT_MAX } from '@/hooks/useLayout';
import { colors } from '@/constants/theme';

type Href = '/' | '/buscar' | '/carrito' | '/perfil';

const NAV: { label: string; href: Href }[] = [
  { label: 'Inicio', href: '/' },
  { label: 'Nuestros Vinos', href: '/buscar' },
  { label: 'Contacto', href: '/perfil' },
];

// Barra oscura de arriba con el logo.
// En computadora también lleva el menú, la lupa y el carrito.
export default function AppHeader() {
  const insets = useSafeAreaInsets();
  const wide = useIsWide();
  const pathname = usePathname();
  const { count } = useCart();

  return (
    <View style={[styles.bar, { paddingTop: insets.top + (wide ? 14 : 10) }]}>
      <View style={[styles.inner, wide && styles.innerWide]}>
        <Pressable
          onPress={() => router.navigate('/')}
          accessibilityRole="link"
          accessibilityLabel="Ir al inicio"
        >
          <BrandLogo tone="dark" size={wide ? 'lg' : 'md'} />
        </Pressable>

        {wide && (
          <View style={styles.nav}>
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Pressable
                  key={item.href}
                  onPress={() => router.navigate(item.href)}
                  style={({ hovered }) => [
                    styles.navItem,
                    active && styles.navItemActive,
                    hovered && !active && styles.navItemHover,
                  ]}
                  accessibilityRole="link"
                  accessibilityState={{ selected: active }}
                >
                  <Text style={[styles.navText, active && styles.navTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        )}

        {wide && (
          <View style={styles.actions}>
            <Pressable
              onPress={() => router.navigate('/buscar')}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel="Buscar vinos"
            >
              <Search size={24} color={colors.cream} strokeWidth={1.8} />
            </Pressable>
            <Pressable
              onPress={() => router.navigate('/carrito')}
              style={styles.iconButton}
              accessibilityRole="button"
              accessibilityLabel={`Ver carrito, ${count} productos`}
            >
              <ShoppingCart size={24} color={colors.cream} strokeWidth={1.8} />
              {count > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{count}</Text>
                </View>
              )}
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.night,
    borderBottomWidth: 1,
    borderBottomColor: colors.nightLine,
    paddingBottom: 12,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  innerWide: {
    width: '100%',
    maxWidth: CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 32,
    justifyContent: 'space-between',
  },
  nav: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  navItem: {
    paddingHorizontal: 20,
    height: 42,
    justifyContent: 'center',
    borderRadius: 999,
  },
  navItemActive: {
    backgroundColor: colors.wine,
  },
  navItemHover: {
    backgroundColor: colors.nightRaised,
  },
  navText: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.cream,
  },
  navTextActive: {
    fontWeight: '700',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 0,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: colors.wine,
    borderWidth: 2,
    borderColor: colors.night,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.cream,
  },
});
