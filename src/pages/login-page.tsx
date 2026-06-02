import { router } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppToast } from "@/components/app-toast";
import {
  getAuthTokenFromLoginResponse,
  getEmployeeProfileFromLoginResponse,
  login,
} from "@/services/auth-service";
import {
  setLoggedInAuthToken,
  setLoggedInEmployeeProfile,
} from "@/services/employee-session-service";
import {
  clearRememberedLogin,
  getRememberLoginState,
  saveRememberedLogin,
} from "@/services/remember-login-service";
import { useToast } from "@/services/toast-service";

const SUPABASE_FONT = Platform.select({
  web: '"Circular Std", Circular, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  default: undefined,
});

export function LoginPage() {
  const [nip, setNip] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { message: toastMessage, showToast, type: toastType, visible: toastVisible } = useToast();

  useEffect(() => {
    const rememberedLogin = getRememberLoginState();

    setRememberMe(rememberedLogin.rememberMe);

    if (rememberedLogin.nip) {
      setNip(rememberedLogin.nip);
    }
  }, []);

  const handleLogin = async () => {
    if (!nip || !password) {
      alert("Mohon isi NIP dan password");
      return;
    }

    setLoading(true);
    try {
      const response = await login({ nip, password });
      const data = await response.json();

      if (response.ok) {
        const authToken = getAuthTokenFromLoginResponse(data);
        const employeeProfile = getEmployeeProfileFromLoginResponse(data, nip);

        if (!authToken) {
          showToast("Login berhasil, tetapi token akses tidak ditemukan dari API.", "error");
          return;
        }

        setLoggedInAuthToken(authToken);
        setLoggedInEmployeeProfile(employeeProfile);

        if (rememberMe) {
          saveRememberedLogin(nip);
        } else {
          clearRememberedLogin();
        }

        showToast("Login Berhasil!", "success");

        setTimeout(() => {
          router.replace({
            pathname: "/dashboard",
            params: { employeeName: employeeProfile.name },
          });
        }, 800);
      } else {
        showToast(data.message || "Login gagal, periksa kembali NIP dan password Anda.", "error");
      }
    } catch (error) {
      console.error(error);
      showToast("Koneksi ke server gagal. Pastikan server menyala dan URL benar.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <AppToast message={toastMessage} type={toastType} visible={toastVisible} />

        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Image
              source={require("@/assets/images/kai.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.logoText}>Hadir KAI</Text>
          </View>
        </View>

        <View style={styles.welcomeSection}>
          <Text style={styles.title}>Selamat Datang!</Text>
          <Text style={styles.subtitle}>
            Silakan masukkan NIP dan password Anda untuk mengakses Dashboard Presensi KAI
          </Text>
        </View>

        <View style={styles.formContainer}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              NIP Pegawai <Text style={styles.asterisk}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan NIP Anda"
              placeholderTextColor="#a0a0a0"
              value={nip}
              onChangeText={setNip}
              keyboardType="numeric"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Password <Text style={styles.asterisk}>*</Text>
            </Text>
            <View style={styles.passwordContainer}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Format YYYY-MM-DD"
                placeholderTextColor="#a0a0a0"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.eyeIcon}
                onPress={() => setShowPassword(!showPassword)}
                activeOpacity={0.7}
              >
                <Text style={styles.eyeIconText}>{showPassword ? "TUTUP" : "LIHAT"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.formOptions}>
            <TouchableOpacity
              style={styles.rememberRow}
              onPress={() => setRememberMe((current) => !current)}
              activeOpacity={0.75}
            >
              <View style={[styles.checkbox, rememberMe && styles.checkboxActive]}>
                {rememberMe && <Text style={styles.checkboxMark}>✓</Text>}
              </View>
              <Text style={styles.rememberText}>Ingat saya</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.forgotPassword}>
              <Text style={styles.forgotPasswordText}>Lupa Password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.loginButton, loading && styles.loginButtonDisabled]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.loginButtonText}>Masuk</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>
              Kesulitan akses? <Text style={styles.footerLink}>Hubungi Admin</Text>
            </Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#ffffff",
  },
  container: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 32,
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 48,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  logoImage: {
    width: 48,
    height: 48,
    marginRight: 12,
  },
  logoText: {
    fontFamily: SUPABASE_FONT,
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  welcomeSection: {
    marginBottom: 36,
  },
  title: {
    fontFamily: SUPABASE_FONT,
    fontSize: 32,
    fontWeight: "700",
    color: "#000",
    marginBottom: 10,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontFamily: SUPABASE_FONT,
    fontSize: 15,
    color: "#888",
    lineHeight: 22,
  },
  formContainer: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontFamily: SUPABASE_FONT,
    fontSize: 14,
    fontWeight: "600",
    color: "#333",
  },
  asterisk: {
    color: "#e74c3c",
  },
  input: {
    fontFamily: SUPABASE_FONT,
    height: 52,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    backgroundColor: "#fff",
    color: "#000",
  },
  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 8,
    backgroundColor: "#fff",
    height: 52,
  },
  passwordInput: {
    fontFamily: SUPABASE_FONT,
    flex: 1,
    paddingHorizontal: 16,
    fontSize: 15,
    color: "#000",
    height: "100%",
  },
  eyeIcon: {
    paddingHorizontal: 16,
    height: "100%",
    justifyContent: "center",
  },
  eyeIconText: {
    fontFamily: SUPABASE_FONT,
    color: "#888",
    fontWeight: "700",
    fontSize: 12,
  },
  formOptions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: -8,
    marginBottom: 8,
    gap: 12,
  },
  rememberRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 32,
    gap: 8,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: "#cfcfcf",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  checkboxActive: {
    backgroundColor: "#005ebe",
    borderColor: "#005ebe",
  },
  checkboxMark: {
    fontFamily: SUPABASE_FONT,
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 18,
  },
  rememberText: {
    fontFamily: SUPABASE_FONT,
    color: "#555",
    fontSize: 14,
    fontWeight: "600",
  },
  forgotPassword: {
    alignSelf: "flex-end",
  },
  forgotPasswordText: {
    fontFamily: SUPABASE_FONT,
    color: "#007BFF",
    fontSize: 14,
    fontWeight: "600",
  },
  loginButton: {
    height: 52,
    backgroundColor: "#005ebe",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  loginButtonDisabled: {
    opacity: 0.7,
  },
  loginButtonText: {
    fontFamily: SUPABASE_FONT,
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  footer: {
    marginTop: 24,
    alignItems: "center",
  },
  footerText: {
    fontFamily: SUPABASE_FONT,
    fontSize: 14,
    color: "#888",
  },
  footerLink: {
    fontFamily: SUPABASE_FONT,
    color: "#007BFF",
    fontWeight: "600",
  },
});
