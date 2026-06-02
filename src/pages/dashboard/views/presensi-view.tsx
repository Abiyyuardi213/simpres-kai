import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from "react-native";

import { AppToast } from "@/components/app-toast";
import { getLoggedInEmployeeProfile } from "@/services/employee-session-service";
import { checkIn, checkOut, getTodayPresensi } from "@/services/presensi-service";
import { useToast } from "@/services/toast-service";
import { DASHBOARD_FONT, dashboardViewStyles as styles } from "./dashboard-view-styles";

interface TodayRecord {
  checkIn?: string;
  checkOut?: string;
  status?: string;
}

export function PresensiView() {
  const profile = getLoggedInEmployeeProfile();
  const nip = profile?.nip;
  const name = profile?.name;

  const [todayRecord, setTodayRecord] = useState<TodayRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { message: toastMessage, showToast, type: toastType, visible: toastVisible } = useToast();

  const fetchTodayStatus = async () => {
    setLoading(true);
    try {
      const response = await getTodayPresensi(nip, name);
      const data = await response.json();

      if (response.ok) {
        const record = data.data || data;
        if (record && typeof record === "object" && (record.jam_masuk || record.check_in || record.check_in_time)) {
          const checkInVal = record.jam_masuk || record.check_in || record.check_in_time || record.in_time;
          const checkOutVal = record.jam_keluar || record.check_out || record.check_out_time || record.out_time;

          setTodayRecord({
            checkIn: typeof checkInVal === "string" ? checkInVal.substring(0, 5) : undefined,
            checkOut:
              typeof checkOutVal === "string" && checkOutVal !== null ? checkOutVal.substring(0, 5) : undefined,
            status: record.status || record.status_presensi || "Hadir",
          });
        } else {
          setTodayRecord(null);
        }
      } else {
        setTodayRecord(null);
      }
    } catch (err) {
      console.error(err);
      setTodayRecord(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodayStatus();
  }, []);

  const handleCheckIn = async () => {
    setActionLoading(true);
    try {
      const response = await checkIn(nip, name);
      const data = await response.json();

      if (response.ok) {
        showToast("Check-in berhasil!", "success");
        fetchTodayStatus();
      } else {
        showToast(data.message || "Gagal melakukan check-in.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Koneksi gagal. Silakan coba lagi.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setActionLoading(true);
    try {
      const response = await checkOut(nip, name);
      const data = await response.json();

      if (response.ok) {
        showToast("Check-out berhasil!", "success");
        fetchTodayStatus();
      } else {
        showToast(data.message || "Gagal melakukan check-out.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Koneksi gagal. Silakan coba lagi.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const hasCheckedIn = !!todayRecord?.checkIn;
  const hasCheckedOut = !!todayRecord?.checkOut;

  return (
    <>
      <AppToast message={toastMessage} type={toastType} visible={toastVisible} />

      <View style={styles.welcomeSection}>
        <Text style={styles.title}>Presensi</Text>
        <Text style={styles.subtitle}>Kelola check-in dan check-out harian Anda.</Text>
      </View>

      <View style={styles.content}>
        {loading ? (
          <View style={localStyles.center}>
            <ActivityIndicator size="large" color="#005ebe" />
            <Text style={localStyles.loadingText}>Memuat status presensi...</Text>
          </View>
        ) : (
          <>
            <View style={[styles.card, hasCheckedOut && localStyles.cardFinished]}>
              <Text style={styles.cardTitle}>
                {!hasCheckedIn
                  ? "Siap Check-in"
                  : !hasCheckedOut
                    ? "Sudah Check-in"
                    : "Presensi Hari Ini Selesai"}
              </Text>
              <Text style={styles.cardText}>
                {!hasCheckedIn
                  ? "Pastikan lokasi dan jadwal kerja Anda sudah sesuai."
                  : !hasCheckedOut
                    ? `Anda telah masuk pada pukul ${todayRecord?.checkIn}. Jangan lupa untuk check-out setelah selesai bekerja.`
                    : `Masuk: ${todayRecord?.checkIn} | Pulang: ${todayRecord?.checkOut}`}
              </Text>
            </View>

            {!hasCheckedOut && (
              <TouchableOpacity
                style={[
                  styles.primaryActionButton,
                  hasCheckedIn && localStyles.checkoutButton,
                  actionLoading && localStyles.buttonDisabled,
                ]}
                activeOpacity={0.8}
                onPress={hasCheckedIn ? handleCheckOut : handleCheckIn}
                disabled={actionLoading}
              >
                {actionLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.primaryActionText}>
                    {hasCheckedIn ? "Check-out Sekarang" : "Check-in Sekarang"}
                  </Text>
                )}
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </>
  );
}

const localStyles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 48,
  },
  loadingText: {
    fontFamily: DASHBOARD_FONT,
    marginTop: 12,
    fontSize: 15,
    color: "#666",
  },
  checkoutButton: {
    backgroundColor: "#e74c3c",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  cardFinished: {
    backgroundColor: "#10b981",
  },
});
