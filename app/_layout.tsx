import { ActivityIndicator, StyleSheet } from 'react-native';
import {
  useFonts,
  BodoniModa_400Regular_Italic,
  BodoniModa_600SemiBold,
  BodoniModa_700Bold,
} from '@expo-google-fonts/bodoni-moda';
import { colors } from '@/constants/theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { AgeGateProvider, useAgeGate } from '@/context/AgeGateContext';
import { CartProvider } from '@/context/CartContext';
import { CatalogProvider } from '@/context/CatalogContext';
import { OrderHistoryProvider } from '@/context/OrderHistoryContext';
import AgeVerificationScreen from './age-verification';

function Gate() {
  const { verified, checking } = useAgeGate();
  const [fontsLoaded, fontError] = useFonts({
    BodoniModa_400Regular_Italic,
    BodoniModa_600SemiBold,
    BodoniModa_700Bold,
  });

  // Si la letra no carga (sin internet, etc.) la app sigue con la del sistema
  if (checking || (!fontsLoaded && !fontError)) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color={colors.wine} />
      </SafeAreaView>
    );
  }

  if (!verified) {
    return <AgeVerificationScreen />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="admin" />
      <Stack.Screen name="+not-found" />
    </Stack>
  );
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <AgeGateProvider>
      <CatalogProvider>
      <CartProvider>
        <OrderHistoryProvider>
          <Gate />
          {/* Letras claras en la barra del celular: la parte de arriba es oscura */}
          <StatusBar style="light" />
        </OrderHistoryProvider>
      </CartProvider>
      </CatalogProvider>
    </AgeGateProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.ground,
  },
});
