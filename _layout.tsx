import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { GameProvider } from '@/hooks/useGameState';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useGame } from '@/hooks/useGameState';

function LoadingScreen() {
  return (
    <View style={styles.loadingContainer}>
      <ActivityIndicator size="large" color="#FF6B35" />
    </View>
  );
}

function AuthWrapper({ children }: { children: React.ReactNode }) {
  const { session, isLoading, signInAnonymously } = useGame();

  useEffect(() => {
    if (!isLoading && !session) {
      signInAnonymously();
    }
  }, [session, isLoading, signInAnonymously]);

  if (isLoading) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}

export default function RootLayout() {
  useFrameworkReady();

  return (
    <GameProvider>
      <AuthWrapper>
        <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
          <Stack.Screen name="game/[level]" />
          <Stack.Screen name="game-over" options={{ animation: 'fade_from_bottom' }} />
          <Stack.Screen name="victory" options={{ animation: 'fade_from_bottom' }} />
          <Stack.Screen name="settings" />
          <Stack.Screen name="achievements" />
          <Stack.Screen name="shop" />
          <Stack.Screen name="daily-reward" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="light" />
      </AuthWrapper>
    </GameProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0F1419',
  },
});
