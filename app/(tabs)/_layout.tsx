import { Tabs } from 'expo-router';
import { Wine, Search, ShoppingBag, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCart } from '@/context/CartContext';
import { colors } from '@/constants/theme';
import AppHeader from '@/components/AppHeader';
import { useIsWide } from '@/hooks/useLayout';

export default function TabsLayout() {
  const { count } = useCart();
  const insets = useSafeAreaInsets();
  const wide = useIsWide();

  return (
    <Tabs
      screenOptions={{
        // Barra oscura con el logo arriba en todas las pantallas
        headerShown: true,
        header: () => <AppHeader />,
        tabBarActiveTintColor: colors.wine,
        tabBarInactiveTintColor: colors.faint,
        // En computadora el menú está arriba, así que se ocultan las pestañas
        tabBarStyle: wide
          ? { display: 'none' }
          : {
              backgroundColor: colors.card,
              borderTopColor: colors.line,
              height: 62 + Math.max(insets.bottom, 10),
              paddingBottom: Math.max(insets.bottom, 10),
              paddingTop: 8,
            },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inicio',
          tabBarIcon: ({ color, focused }) => (
            <Wine size={23} color={color} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="buscar"
        options={{
          title: 'Buscar',
          tabBarIcon: ({ color, focused }) => (
            <Search size={23} color={color} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
      <Tabs.Screen
        name="carrito"
        options={{
          title: 'Carrito',
          tabBarIcon: ({ color, focused }) => (
            <ShoppingBag size={23} color={color} strokeWidth={focused ? 2.2 : 1.75} />
          ),
          tabBarBadge: count > 0 ? count : undefined,
          tabBarBadgeStyle: {
            backgroundColor: colors.wine,
            color: colors.cream,
            fontSize: 11,
            fontWeight: '700',
          },
        }}
      />
      <Tabs.Screen
        name="perfil"
        options={{
          title: 'Perfil',
          tabBarIcon: ({ color, focused }) => (
            <User size={23} color={color} strokeWidth={focused ? 2.2 : 1.75} />
          ),
        }}
      />
    </Tabs>
  );
}
