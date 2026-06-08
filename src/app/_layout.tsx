import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import AppTabs from '@/components/app-tabs';
import AuthScreen from '@/app/auth';
import { LibraryProvider, useLibrary } from '@/context/library-context';

function LayoutContent() {
  const { isLoggedIn, isHydrated } = useLibrary();

  if (!isHydrated) {
    return null;
  }

  return isLoggedIn ? <AppTabs /> : <AuthScreen />;
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AnimatedSplashOverlay />
      <LibraryProvider>
        <LayoutContent />
      </LibraryProvider>
    </ThemeProvider>
  );
}
