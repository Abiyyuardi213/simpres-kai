import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import {
  getPresensiHistory,
  parsePresensiHistory,
  type PresensiRecord,
} from "@/services/presensi-service";
import { DASHBOARD_FONT, dashboardViewStyles as styles } from "./dashboard-view-styles";

const MONTH_NAMES = [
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

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getMonthRange(date: Date) {
  const start = new Date(date.getFullYear(), date.getMonth(), 1);
  const end = new Date(date.getFullYear(), date.getMonth() + 1, 0);

  return {
    endDate: toDateInputValue(end),
    month: String(date.getMonth() + 1).padStart(2, "0"),
    startDate: toDateInputValue(start),
    year: String(date.getFullYear()),
  };
}

function parseRecordDate(date: string) {
  const match = date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);

  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }

  return new Date(date);
}

function isRecordInMonth(record: PresensiRecord, selectedDate: Date) {
  const date = parseRecordDate(record.date);

  return (
    !Number.isNaN(date.getTime()) &&
    date.getFullYear() === selectedDate.getFullYear() &&
    date.getMonth() === selectedDate.getMonth()
  );
}

export function RiwayatView() {
  const [history, setHistory] = useState<PresensiRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const monthRange = useMemo(() => getMonthRange(selectedMonth), [selectedMonth]);
  const selectedMonthLabel = `${MONTH_NAMES[selectedMonth.getMonth()]} ${selectedMonth.getFullYear()}`;

  const fetchHistory = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await getPresensiHistory(monthRange.month, monthRange.year, {
        endDate: monthRange.endDate,
        startDate: monthRange.startDate,
      });
      const data = await response.json();

      if (response.ok) {
        const records = parsePresensiHistory(data).filter((record) =>
          isRecordInMonth(record, selectedMonth)
        );
        records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        setHistory(records);
      } else {
        setError(data.message || "Gagal memuat riwayat presensi.");
      }
    } catch (err) {
      console.error(err);
      setError("Koneksi gagal. Silakan periksa jaringan Anda.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [monthRange.endDate, monthRange.month, monthRange.startDate, monthRange.year]);

  const shiftMonth = (direction: -1 | 1) => {
    setSelectedMonth((currentMonth) => {
      return new Date(currentMonth.getFullYear(), currentMonth.getMonth() + direction, 1);
    });
  };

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

  const getStatusStyle = (status: string) => {
    const normalized = status.toLowerCase();
    if (
      normalized.includes("hadir") ||
      normalized.includes("present") ||
      normalized.includes("ontime") ||
      normalized.includes("on time")
    ) {
      return {
        bg: "#ecfdf5",
        text: "#10b981",
        label: "Hadir",
      };
    }
    if (normalized.includes("telat") || normalized.includes("lambat") || normalized.includes("late")) {
      return {
        bg: "#fffbeb",
        text: "#f59e0b",
        label: "Terlambat",
      };
    }
    if (
      normalized.includes("izin") ||
      normalized.includes("sakit") ||
      normalized.includes("leave") ||
      normalized.includes("cuti")
    ) {
      return {
        bg: "#f5f3ff",
        text: "#8b5cf6",
        label: status.charAt(0).toUpperCase() + status.slice(1),
      };
    }
    if (
      normalized.includes("alpha") ||
      normalized.includes("mangkir") ||
      normalized.includes("absent") ||
      normalized.includes("tidak")
    ) {
      return {
        bg: "#fef2f2",
        text: "#ef4444",
        label: "Alpa",
      };
    }
    return {
      bg: "#f3f4f6",
      text: "#4b5563",
      label: status,
    };
  };

  const renderItem = ({ item }: { item: PresensiRecord }) => {
    const statusInfo = getStatusStyle(item.status);

    return (
      <View style={localStyles.historyCard}>
        <View style={localStyles.cardHeader}>
          <Text style={localStyles.cardDate}>{formatDateIndo(item.date)}</Text>
          <View style={[localStyles.statusBadge, { backgroundColor: statusInfo.bg }]}>
            <Text style={[localStyles.statusBadgeText, { color: statusInfo.text }]}>
              {statusInfo.label}
            </Text>
          </View>
        </View>

        <View style={localStyles.timeRow}>
          <View style={localStyles.timeCol}>
            <Text style={localStyles.timeLabel}>Check-in</Text>
            <Text style={localStyles.timeValue}>{item.checkIn}</Text>
          </View>
          <View style={localStyles.timeCol}>
            <Text style={localStyles.timeLabel}>Check-out</Text>
            <Text style={localStyles.timeValue}>{item.checkOut}</Text>
          </View>
        </View>

        {item.notes ? (
          <View style={localStyles.notesSection}>
            <Text style={localStyles.notesLabel}>Catatan:</Text>
            <Text style={localStyles.notesText}>{item.notes}</Text>
          </View>
        ) : null}
      </View>
    );
  };

  return (
    <>
      <View style={styles.welcomeSection}>
        <Text style={styles.title}>Riwayat</Text>
        <Text style={styles.subtitle}>Pantau catatan presensi dalam interval satu bulan.</Text>
      </View>

      <View style={styles.content}>
        <View style={localStyles.monthFilterCard}>
          <TouchableOpacity style={localStyles.monthButton} onPress={() => shiftMonth(-1)}>
            <Text style={localStyles.monthButtonText}>Sebelumnya</Text>
          </TouchableOpacity>
          <View style={localStyles.monthInfo}>
            <Text style={localStyles.monthLabel}>{selectedMonthLabel}</Text>
            <Text style={localStyles.monthRangeText}>
              {monthRange.startDate} - {monthRange.endDate}
            </Text>
          </View>
          <TouchableOpacity style={localStyles.monthButton} onPress={() => shiftMonth(1)}>
            <Text style={localStyles.monthButtonText}>Berikutnya</Text>
          </TouchableOpacity>
        </View>

        {loading ? (
          <View style={localStyles.center}>
            <ActivityIndicator size="large" color="#005ebe" />
            <Text style={localStyles.loadingText}>Memuat riwayat...</Text>
          </View>
        ) : error ? (
          <View style={localStyles.center}>
            <Text style={localStyles.errorText}>{error}</Text>
            <TouchableOpacity style={localStyles.retryButton} onPress={() => fetchHistory()}>
              <Text style={localStyles.retryButtonText}>Coba Lagi</Text>
            </TouchableOpacity>
          </View>
        ) : history.length === 0 ? (
          <View style={styles.cardOutline}>
            <Text style={styles.cardOutlineTitle}>Belum Ada Riwayat</Text>
            <Text style={styles.cardOutlineText}>
              Riwayat presensi untuk bulan {selectedMonthLabel} belum tersedia.
            </Text>
          </View>
        ) : (
          <View style={localStyles.listContainer}>
            {history.map((item) => (
              <View key={String(item.id)}>{renderItem({ item })}</View>
            ))}
          </View>
        )}
      </View>
    </>
  );
}

const localStyles = StyleSheet.create({
  listContainer: {
    paddingBottom: 24,
  },
  monthFilterCard: {
    borderWidth: 1,
    borderColor: "#e0e6ef",
    borderRadius: 12,
    backgroundColor: "#ffffff",
    padding: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  monthButton: {
    minHeight: 34,
    borderRadius: 8,
    backgroundColor: "#eef6ff",
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  monthButtonText: {
    fontFamily: DASHBOARD_FONT,
    color: "#005ebe",
    fontSize: 11,
    fontWeight: "800",
  },
  monthInfo: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  monthLabel: {
    fontFamily: DASHBOARD_FONT,
    color: "#111827",
    fontSize: 15,
    fontWeight: "800",
    textAlign: "center",
  },
  monthRangeText: {
    fontFamily: DASHBOARD_FONT,
    color: "#7a8497",
    fontSize: 10,
    textAlign: "center",
  },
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
  errorText: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 15,
    color: "#e74c3c",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    backgroundColor: "#005ebe",
    borderRadius: 8,
  },
  retryButtonText: {
    fontFamily: DASHBOARD_FONT,
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14,
  },
  historyCard: {
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e0e0e0",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    paddingBottom: 10,
    marginBottom: 12,
  },
  cardDate: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 14,
    fontWeight: "700",
    color: "#333",
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusBadgeText: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 11,
    fontWeight: "700",
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  timeCol: {
    flex: 1,
    backgroundColor: "#f8fafc",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  timeLabel: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 11,
    color: "#64748b",
    marginBottom: 4,
  },
  timeValue: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
  },
  notesSection: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#f0f0f0",
  },
  notesLabel: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 11,
    fontWeight: "600",
    color: "#64748b",
  },
  notesText: {
    fontFamily: DASHBOARD_FONT,
    fontSize: 13,
    color: "#334155",
    marginTop: 2,
  },
});
