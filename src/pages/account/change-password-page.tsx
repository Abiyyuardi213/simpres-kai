import { useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";

import { accountPageStyles as styles } from "./account-page-styles";
import { AccountPageShell } from "./account-page-shell";

export function ChangePasswordPage() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const canSubmit = Boolean(currentPassword && newPassword && confirmPassword && newPassword === confirmPassword);

  return (
    <AccountPageShell title="Ubah Password" subtitle="Perbarui password akses aplikasi">
      <View style={styles.card}>
        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password Saat Ini</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan password saat ini"
            placeholderTextColor="#9aa3b2"
            value={currentPassword}
            onChangeText={setCurrentPassword}
            secureTextEntry
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Password Baru</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan password baru"
            placeholderTextColor="#9aa3b2"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Konfirmasi Password Baru</Text>
          <TextInput
            style={styles.input}
            placeholder="Ulangi password baru"
            placeholderTextColor="#9aa3b2"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
        </View>

        <TouchableOpacity
          style={[styles.button, !canSubmit && styles.buttonDisabled]}
          disabled={!canSubmit}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Simpan Password</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.helperCard}>
        <Text style={styles.helperText}>
          Endpoint ubah password belum tersedia pada daftar API, jadi halaman ini disiapkan sebagai tampilan awal.
        </Text>
      </View>
    </AccountPageShell>
  );
}
