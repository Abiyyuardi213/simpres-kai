import { useEffect, useState } from "react";
import { ActivityIndicator, Text, TextInput, TouchableOpacity, View } from "react-native";

import { getEmployeeProfileFromApiResponse, getProfile } from "@/services/auth-service";
import { updateProfileContact } from "@/services/account-service";
import {
  getLoggedInEmployeeProfile,
  setLoggedInEmployeeProfile,
} from "@/services/employee-session-service";
import { accountPageStyles as styles } from "./account-page-styles";
import { AccountPageShell } from "./account-page-shell";

export function ContactSecurityPage() {
  const sessionProfile = getLoggedInEmployeeProfile();
  const [email, setEmail] = useState(sessionProfile?.email || "");
  const [phone, setPhone] = useState(sessionProfile?.phone || "");
  const [loading, setLoading] = useState(!sessionProfile?.email && !sessionProfile?.phone);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadCurrentContact = async () => {
      try {
        const response = await getProfile();
        const data = await response.json();

        if (!response.ok) {
          return;
        }

        const profile = getEmployeeProfileFromApiResponse(data, sessionProfile?.nip || "-");
        setLoggedInEmployeeProfile(profile);

        if (isMounted) {
          setEmail(profile.email || "");
          setPhone(profile.phone || "");
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCurrentContact();

    return () => {
      isMounted = false;
    };
  }, [sessionProfile?.nip]);

  const handleSave = async () => {
    setSaving(true);

    try {
      await updateProfileContact({ email, phone });
      const currentProfile = getLoggedInEmployeeProfile();

      if (currentProfile) {
        setLoggedInEmployeeProfile({
          ...currentProfile,
          email,
          phone,
        });
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountPageShell
      title="Kontak & Keamanan"
      subtitle="Kelola email, nomor handphone, dan keamanan akun"
    >
      <View style={styles.card}>
        {loading && <ActivityIndicator color="#005ebe" />}

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan email aktif"
            placeholderTextColor="#9aa3b2"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
        </View>

        <View style={styles.fieldGroup}>
          <Text style={styles.label}>Nomor Handphone</Text>
          <TextInput
            style={styles.input}
            placeholder="Masukkan nomor handphone"
            placeholderTextColor="#9aa3b2"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSave}
          disabled={saving}
          activeOpacity={0.8}
        >
          {saving ? <ActivityIndicator color="#ffffff" /> : <Text style={styles.buttonText}>Simpan</Text>}
        </TouchableOpacity>
      </View>

      <View style={styles.helperCard}>
        <Text style={styles.helperText}>
          Pastikan kontak selalu aktif untuk notifikasi presensi, reset password, dan komunikasi dari admin.
        </Text>
      </View>
    </AccountPageShell>
  );
}
