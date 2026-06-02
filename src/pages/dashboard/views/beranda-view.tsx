import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { getLoggedInEmployeeProfile } from "@/services/employee-session-service";
import {
  getPresensiHistory,
  getTodayPresensi,
  parsePresensiHistory,
  type PresensiRecord,
} from "@/services/presensi-service";
import { DASHBOARD_FONT, dashboardViewStyles as styles } from "./dashboard-view-styles";

interface TodayRecord {
  checkIn?: string;
  checkOut?: string;
  status?: string;
}

export function BerandaView() {
  const profile = getLoggedInEmployeeProfile();
  const nip = profile?.nip;
  const name = profile?.name;

  const [todayRecord, setTodayRecord] = useState<TodayRecord | null>(null);
  const [lastRecord, setLastRecord] = useState<PresensiRecord | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      setLoading(true);
      try {
        const todayResponse = await getTodayPresensi(nip, name);
        const todayData = await todayResponse.json();

        if (isMounted && todayResponse.ok) {
          const record = todayData.data || todayData;
          if (record && typeof record === "object" && (record.jam_masuk || record.check_in || record.check_in_time)) {
            const checkInVal = record.jam_masuk || record.check_in || record.check_in_time || record.in_time;
            const checkOutVal = record.jam_keluar || record.check_out || record.check_out_time || record.out_time;

            setTodayRecord({
              checkIn: typeof checkInVal === "string" ? checkInVal.substring(0, 5) : undefined,
              checkOut:
                typeof checkOutVal === "string" && checkOutVal !== null ? checkOutVal.substring(0, 5) : undefined,
              status: record.status || record.status_presensi || "Hadir",
            });
          }
        }

        const currentDate = new Date();
        const currentMonth = String(currentDate.getMonth() + 1).padStart(2, "0");
        const currentYear = String(currentDate.getFullYear());

        const historyResponse = await getPresensiHistory(currentMonth, currentYear);
        const historyData = await historyResponse.json();

        if (isMounted && historyResponse.ok) {
          const records = parsePresensiHistory(historyData);
          if (records.length > 0) {
            records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setLastRecord(records[0]);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  const formatDateIndo = (dateStr: string): string => {
    try {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return dateStr;

      const days = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
      const months = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];

      const dayName = days[date.getDay()];
      const day = date.getDate();
      const monthName = months[date.getMonth()];
      const year = date.getFullYear();

      return `${dayName}, ${day} ${monthName} ${year}`;
    } catch {
      return dateStr;
    }
  };

  const hasCheckedIn = !!todayRecord?.checkIn;
  const hasCheckedOut = !!todayRecord?.checkOut;

  return (
    <>
      <View style={styles.welcomeSection}>
        <Text style={styles.title}>Dashboard</Text>
        <Text style={styles.subtitle}>Selamat datang di Sistem Presensi KAI</Text>
      </View>

      <View style={styles.content}>
        {loading ? (
          <View style={localStyles.center}>
            <ActivityIndicator size="large" color="#005ebe" />
            <Text style={localStyles.loadingText}>Memuat status dashboard...</Text>
          </View>
        ) : (
          <>
            <View style={[styles.card, hasCheckedOut && localStyles.cardFinished]}>
              <Text style={styles.cardTitle}>Status Presensi Hari Ini</Text>
              <Text style={styles.cardText}>
                {!hasCheckedIn
                  ? "Belum melakukan Check-in"
                  : !hasCheckedOut
                    ? `Sudah Check-in pada ${todayRecord?.checkIn}`
                    : `Sudah Check-out (Masuk: ${todayRecord?.checkIn} | Pulang: ${todayRecord?.checkOut})`}
              </Text>
            </View>

            <View style={styles.cardOutline}>
              <Text style={styles.cardOutlineTitle}>Riwayat Terakhir</Text>
              {lastRecord ? (
                <View>
                  <Text style={localStyles.historyDate}>{formatDateIndo(lastRecord.date)}</Text>
                  <Text style={localStyles.historyDetails}>
                    Masuk: {lastRecord.checkIn} | Pulang: {lastRecord.checkOut} ({lastRecord.status})
                  </Text>
                </View>
              ) : (
                <Text style={styles.cardOutlineText}>Belum ada riwayat presensi yang terekam.</Text>
              )}
            </View>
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
  cardFinished: {
    backgroundColor: "#10b981",
  },
  historyDate: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
    marginBottom: 4,
  },
  historyDetails: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 14,
    color: "#666",
  },
});
