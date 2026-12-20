import { Stack } from 'expo-router';
import { colors, fonts } from '@/constants/theme';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: colors.night },
        headerTintColor: colors.cream,
        headerTitleStyle: { fontFamily: fonts.displaySemi, fontSize: 20 },
        contentStyle: { backgroundColor: colors.ground },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Administrar tienda' }} />
      <Stack.Screen name="vino" options={{ title: 'Vino' }} />
    </Stack>
  );
}
