import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';
import { Stack } from 'expo-router';
import '@/global.css';


export default function TabLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="dashboard" />
        <Stack.Screen name="dashboard/presensi" />
        <Stack.Screen name="dashboard/riwayat" />
        <Stack.Screen name="dashboard/profile" />
        <Stack.Screen name="account/contact-security" />
        <Stack.Screen name="account/change-password" />
        <Stack.Screen name="account/notifications" />
        <Stack.Screen name="app/help" />
        <Stack.Screen name="app/privacy-policy" />
        <Stack.Screen name="app/about" />
        <Stack.Screen name="employment/job-history" />
        <Stack.Screen name="employment/payroll-insurance" />
        <Stack.Screen name="employment/payroll-detail" />
      </Stack>
    </ThemeProvider>
  );
}
