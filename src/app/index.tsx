import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { MaxContentWidth, Spacing } from "@/constants/theme";

export default function LoginScreen() {
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const colorScheme = useColorScheme();

  const isDark = colorScheme === "dark";

  // Konfigurasi Base URL API
  // Jika di jalankan via browser/web: 127.0.0.1 bisa digunakan
  // Jika di jalankan via emulator android: harus menggunakan 10.0.2.2 karena 127.0.0.1 merujuk ke emulator itu sendiri
  const API_URL =
    Platform.OS === "android"
      ? "http://10.0.2.2:8000/api"
      : "http://127.0.0.1:8000/api";

  const handleLogin = async () => {
    if (!nip || !password) {
      alert("Mohon isi NIP dan password");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json", // Penting untuk Laravel Sanctum/API
        },
        body: JSON.stringify({ nip, tanggal_lahir: password, password }),
      });

      const data = await response.json();

      if (response.ok) {
        // Disini kita bisa simpan token di SecureStore / AsyncStorage
        // const token = data.token || data.access_token;
        alert("Login Berhasil!");

        // Router diarahkan ke halaman dashboard setelah sukses
        router.replace("/dashboard");
      } else {
        alert(
          data.message || "Login gagal, periksa kembali NIP dan password Anda."
        );
      }
    } catch (error) {
      console.error(error);
      alert(
        "Koneksi ke server gagal. Pastikan server API (127.0.0.1:8000) sudah menyala dan URL sudah benar.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.logoPlaceholder}>
              <ThemedText type="title" style={styles.logoText}>
                KAI
              </ThemedText>
            </View>
            <ThemedText type="title" style={styles.title}>
              Simpres KAI
            </ThemedText>
            <ThemedText type="default" style={styles.subtitle}>
              Sistem Presensi Pegawai
            </ThemedText>
          </View>

          <View
            style={[
              styles.formContainer,
              {
                backgroundColor: isDark ? "#212225" : "#ffffff",
                shadowColor: isDark ? "#000" : "#d1d1d1",
              },
            ]}
          >
            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemibold" style={styles.label}>
                NIP Pegawai
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#2e3135" : "#f5f5f5",
                    color: isDark ? "#ffffff" : "#000000",
                    borderColor: isDark ? "#3e4145" : "#e0e0e0",
                  },
                ]}
                placeholder="Masukkan NIP Anda"
                placeholderTextColor={isDark ? "#888" : "#a0a0a0"}
                value={nip}
                onChangeText={setNip}
                keyboardType="numeric"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <ThemedText type="defaultSemibold" style={styles.label}>
                Password
              </ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: isDark ? "#2e3135" : "#f5f5f5",
                    color: isDark ? "#ffffff" : "#000000",
                    borderColor: isDark ? "#3e4145" : "#e0e0e0",
                  },
                ]}
                placeholder="Format YYYY-MM-DD"
                placeholderTextColor={isDark ? "#888" : "#a0a0a0"}
                value={password}
                onChangeText={setPassword}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={[
                styles.loginButton,
                loading && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <ThemedText
                  type="defaultSemibold"
                  style={styles.loginButtonText}
                >
                  Masuk
                </ThemedText>
              )}
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <ThemedText style={styles.footerText}>
              © 2026 PT Kereta Api Indonesia (Persero)
            </ThemedText>
          </View>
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
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    width: "100%",
    maxWidth: MaxContentWidth,
    paddingHorizontal: Spacing.four,
    justifyContent: "center",
  },
  header: {
    alignItems: "center",
    marginBottom: Spacing.five,
  },
  logoPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#F36E21", // Orange khas KAI
    alignItems: "center",
    justifyContent: "center",
    marginBottom: Spacing.three,
    shadowColor: "#F36E21",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  logoText: {
    color: "#ffffff",
    fontSize: 28,
    fontWeight: "900",
  },
  title: {
    fontSize: 28,
    marginBottom: Spacing.one,
  },
  subtitle: {
    opacity: 0.7,
  },
  formContainer: {
    padding: Spacing.four,
    borderRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 5,
    gap: Spacing.four,
  },
  inputGroup: {
    gap: Spacing.two,
  },
  label: {
    marginLeft: Spacing.one,
  },
  input: {
    height: 56,
    borderRadius: 16,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
    borderWidth: 1,
  },
  loginButton: {
    height: 56,
    backgroundColor: "#1F3E7C", // Biru gelap khas KAI
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: Spacing.two,
    shadowColor: "#1F3E7C",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    color: "#ffffff",
    fontSize: 16,
  },
  footer: {
    marginTop: Spacing.six,
    alignItems: "center",
  },
  footerText: {
    opacity: 0.5,
    fontSize: 12,
  },
});
