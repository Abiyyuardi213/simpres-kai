import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppToast } from "@/components/app-toast";
import { BottomBar, type BottomBarKey } from "@/components/bottom-bar";
import { LogoutConfirmationModal } from "@/components/logout-confirmation-modal";
import { BerandaView } from "@/pages/dashboard/views/beranda-view";
import { PresensiView } from "@/pages/dashboard/views/presensi-view";
import { ProfilView } from "@/pages/dashboard/views/profil-view";
import { RiwayatView } from "@/pages/dashboard/views/riwayat-view";
import {
  getEmployeeProfileFromApiResponse,
  getProfile,
  type EmployeeProfile,
} from "@/services/auth-service";
import {
  clearLoggedInEmployeeProfile,
  getLoggedInAuthToken,
  getLoggedInEmployeeProfile,
  setLoggedInEmployeeProfile,
} from "@/services/employee-session-service";
import { useModalVisibility } from "@/services/modal-service";
import { useToast } from "@/services/toast-service";

const SUPABASE_FONT = Platform.select({
  web: '"Circular Std", Circular, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  default: undefined,
});

type DashboardPageProps = {
  activeMenu?: BottomBarKey;
};

export function DashboardPage({ activeMenu = "beranda" }: DashboardPageProps) {
  const params = useLocalSearchParams<{ employeeName?: string }>();
  const [employeeProfile, setEmployeeProfile] = useState<EmployeeProfile>(() => {
    const sessionEmployeeProfile = getLoggedInEmployeeProfile();
    const employeeName =
      typeof params.employeeName === "string" && params.employeeName.trim()
        ? params.employeeName.trim()
        : sessionEmployeeProfile?.name || "Pegawai KAI";

    return {
      name: employeeName,
      nip: sessionEmployeeProfile?.nip || "-",
      position: sessionEmployeeProfile?.position || "-",
      photoUrl: sessionEmployeeProfile?.photoUrl,
      nik: sessionEmployeeProfile?.nik,
      birthPlace: sessionEmployeeProfile?.birthPlace,
      birthDate: sessionEmployeeProfile?.birthDate,
    gender: sessionEmployeeProfile?.gender,
    religion: sessionEmployeeProfile?.religion,
    address: sessionEmployeeProfile?.address,
    email: sessionEmployeeProfile?.email,
    phone: sessionEmployeeProfile?.phone,
  };
  });
  const logoutModal = useModalVisibility();
  const { message: toastMessage, showToast, visible: toastVisible } = useToast();

  useEffect(() => {
    const token = getLoggedInAuthToken();
    if (!token) {
      router.replace("/");
      return;
    }

    let isMounted = true;

    const loadProfile = async () => {
      try {
        const response = await getProfile();
        const data = await response.json();

        if (!response.ok) {
          return;
        }

        const nextEmployeeProfile = getEmployeeProfileFromApiResponse(data, employeeProfile.nip);
        setLoggedInEmployeeProfile(nextEmployeeProfile);

        if (isMounted) {
          setEmployeeProfile(nextEmployeeProfile);
        }
      } catch (error) {
        console.error(error);
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, [employeeProfile.nip]);

  const confirmLogout = () => {
    logoutModal.closeModal();
    clearLoggedInEmployeeProfile();
    showToast("Anda telah berhasil keluar dari sesi.");
    setTimeout(() => {
      router.replace("/");
    }, 1200);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <AppToast message={toastMessage} visible={toastVisible} />

        <View style={styles.header}>
          <View style={styles.logoRow}>
            <Image
              source={require("@/assets/images/kai.png")}
              style={styles.logoImage}
              resizeMode="contain"
            />
            <Text style={styles.logoText}>Hadir KAI</Text>
          </View>

          <TouchableOpacity
            style={styles.headerLogoutButton}
            onPress={logoutModal.openModal}
            activeOpacity={0.8}
          >
            <Text style={styles.headerLogoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollArea}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {activeMenu === "beranda" && <BerandaView />}
          {activeMenu === "presensi" && <PresensiView />}
          {activeMenu === "riwayat" && <RiwayatView />}
          {activeMenu === "profil" && (
            <ProfilView employeeProfile={employeeProfile} onLogoutPress={logoutModal.openModal} />
          )}
        </ScrollView>

        <BottomBar activeMenu={activeMenu} />
      </View>

      <LogoutConfirmationModal
        visible={logoutModal.visible}
        onCancel={logoutModal.closeModal}
        onConfirm={confirmLogout}
      />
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
    paddingBottom: 104,
    backgroundColor: "#ffffff",
  },
  header: {
    marginBottom: 28,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  scrollArea: {
    flex: 1,
    marginHorizontal: -28,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingBottom: 132,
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
  headerLogoutButton: {
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e74c3c",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ffffff",
  },
  headerLogoutText: {
    fontFamily: SUPABASE_FONT,
    color: "#e74c3c",
    fontSize: 14,
    fontWeight: "700",
  },
});
