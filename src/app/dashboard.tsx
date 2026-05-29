import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing, MaxContentWidth } from '@/constants/theme';

export default function DashboardScreen() {
  const handleLogout = () => {
    // Kembali ke halaman login
    router.replace('/');
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText type="title" style={styles.title}>Dashboard</ThemedText>
            <ThemedText type="default" style={styles.subtitle}>Selamat datang di Sistem Presensi KAI</ThemedText>
          </View>

          <View style={styles.card}>
            <ThemedText type="defaultSemibold" style={styles.cardTitle}>Status Presensi Hari Ini</ThemedText>
            <ThemedText type="default" style={styles.cardText}>Belum melakukan Check-in</ThemedText>
          </View>

          <View style={styles.cardOutline}>
            <ThemedText type="defaultSemibold" style={styles.cardOutlineTitle}>Riwayat Terakhir</ThemedText>
            <ThemedText type="default" style={styles.cardOutlineText}>Belum ada riwayat presensi yang terekam hari ini.</ThemedText>
          </View>

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} activeOpacity={0.8}>
            <ThemedText type="defaultSemibold" style={styles.logoutButtonText}>Keluar / Logout</ThemedText>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
    alignItems: 'center',
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.six,
  },
  header: {
    marginBottom: Spacing.six,
  },
  title: {
    fontSize: 32,
    marginBottom: Spacing.one,
  },
  subtitle: {
    opacity: 0.7,
  },
  card: {
    backgroundColor: '#F36E21', // Orange KAI
    padding: Spacing.four,
    borderRadius: 16,
    marginBottom: Spacing.four,
    shadowColor: '#F36E21',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  cardTitle: {
    color: '#ffffff',
    fontSize: 18,
    marginBottom: Spacing.two,
  },
  cardText: {
    color: '#ffffff',
    opacity: 0.9,
  },
  cardOutline: {
    borderWidth: 1,
    borderColor: '#3e4145',
    padding: Spacing.four,
    borderRadius: 16,
    marginBottom: Spacing.six,
  },
  cardOutlineTitle: {
    fontSize: 18,
    marginBottom: Spacing.two,
  },
  cardOutlineText: {
    opacity: 0.7,
  },
  logoutButton: {
    height: 56,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: '#ff4444',
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    marginBottom: Spacing.six,
  },
  logoutButtonText: {
    color: '#ff4444',
    fontSize: 16,
  }
});
