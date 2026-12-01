import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { RENKLER } from '../utils/tema';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />

      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: RENKLER.ana,
          },
          headerTintColor: '#FFFFFF',
          headerTitleStyle: {
            fontWeight: '700',
            fontSize: 17,
          },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: {
            backgroundColor: RENKLER.arkaPlan,
          },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'Akıllı Kampüs' }}
        />

        <Stack.Screen
          name="yeni-bildirim"
          options={{ title: 'Yeni Bildirim' }}
        />

        <Stack.Screen
          name="bildirimler"
          options={{ title: 'Bildirimlerim' }}
        />

        <Stack.Screen
          name="bildirim/[id]"
          options={{ title: 'Bildirim Detayı' }}
        />

        <Stack.Screen
          name="kampus-haritasi"
          options={{ title: 'Kampüs Haritası' }}
        />

        <Stack.Screen
          name="istatistikler"
          options={{ title: 'İstatistikler' }}
        />
      </Stack>
    </>
  );
}
