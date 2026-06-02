import { useEffect, useState } from "react";
import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { AccountPageShell } from "@/pages/account/account-page-shell";
import { accountPageStyles as styles } from "@/pages/account/account-page-styles";
import {
  getPayrollDetail,
  parsePayrollDetail,
  PayrollItem,
} from "@/services/employment-service";

export function PayrollDetailPage() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [payroll, setPayroll] = useState<PayrollItem>();

  const loadData = async () => {
    if (!id) {
      setErrorMessage("ID payroll tidak tersedia.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setErrorMessage("");

    try {
      const response = await getPayrollDetail(id);
      const data = await response.json();

      if (!response.ok) {
        setPayroll(undefined);
        setErrorMessage("Detail payroll belum bisa dimuat dari server.");
        return;
      }

      setPayroll(parsePayrollDetail(data));
    } catch (error) {
      console.error(error);
      setPayroll(undefined);
      setErrorMessage("Gagal memuat detail payroll.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  return (
    <AccountPageShell title="Detail Payroll" subtitle="Informasi lengkap gaji pegawai">
      <View style={styles.notificationCard}>
        {loading ? <ActivityIndicator style={{ paddingVertical: 24 }} color="#005ebe" /> : null}

        {!loading && errorMessage ? (
          <View style={styles.notificationItem}>
            <Text style={styles.emptyText}>{errorMessage}</Text>
            <Pressable style={[styles.button, styles.smallButton]} onPress={loadData}>
              <Text style={styles.buttonText}>Muat Ulang</Text>
            </Pressable>
          </View>
        ) : null}

        {!loading && !errorMessage && payroll ? (
          <View style={styles.notificationItem}>
            <View style={styles.notificationTitleRow}>
              <Text style={styles.notificationTitle}>{payroll.period}</Text>
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>{payroll.status}</Text>
              </View>
            </View>

            <View style={styles.payrollHeroBox}>
              <Text style={styles.detailLabel}>Total Gaji</Text>
              <Text style={styles.payrollHeroAmount}>{payroll.amount}</Text>
            </View>

            <View style={styles.detailGrid}>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Gaji Pokok</Text>
                <Text style={styles.detailValue}>{payroll.basicSalary}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tunjangan</Text>
                <Text style={styles.detailValue}>{payroll.totalAllowance}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Potongan</Text>
                <Text style={styles.detailValue}>{payroll.deductions}</Text>
              </View>
              <View style={styles.detailRow}>
                <Text style={styles.detailLabel}>Tanggal Bayar</Text>
                <Text style={styles.detailValue}>{payroll.paidAt}</Text>
              </View>
            </View>

            {payroll.details.length > 0 ? (
              <View style={styles.payrollComponentBox}>
                <Text style={styles.payrollComponentTitle}>Rincian Gaji</Text>
                {payroll.details.map((detail) => (
                  <View key={detail.key} style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{detail.label}</Text>
                    <Text style={styles.detailValue}>{detail.value}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {payroll.components.length > 0 ? (
              <View style={styles.payrollComponentBox}>
                <Text style={styles.payrollComponentTitle}>Atribut Gaji</Text>
                {payroll.components.map((component) => (
                  <View key={component.id} style={styles.detailRow}>
                    <Text style={styles.detailLabel}>{component.label}</Text>
                    <Text style={styles.detailValue}>{component.amount}</Text>
                  </View>
                ))}
              </View>
            ) : null}
          </View>
        ) : null}
      </View>
    </AccountPageShell>
  );
}
