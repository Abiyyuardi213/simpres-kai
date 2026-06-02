import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import { router } from "expo-router";

import { AccountPageShell } from "@/pages/account/account-page-shell";
import { accountPageStyles as styles } from "@/pages/account/account-page-styles";
import {
  getInsurance,
  getPayroll,
  InsuranceInfo,
  parseInsurance,
  parsePayroll,
  PayrollItem,
} from "@/services/employment-service";

export function PayrollInsurancePage() {
  const [errorMessage, setErrorMessage] = useState("");
  const [insurance, setInsurance] = useState<InsuranceInfo>({
    memberNumber: "-",
    policyNumber: "-",
    provider: "-",
    status: "-",
    type: "-",
    validUntil: "-",
  });
  const [loading, setLoading] = useState(true);
  const [payrollItems, setPayrollItems] = useState<PayrollItem[]>([]);

  const loadData = async () => {
    setLoading(true);
    setErrorMessage("");

    try {
      const [payrollResponse, insuranceResponse] = await Promise.all([
        getPayroll(),
        getInsurance(),
      ]);

      const payrollData = await payrollResponse.json();
      const insuranceData = await insuranceResponse.json();

      if (payrollResponse.ok) {
        setPayrollItems(parsePayroll(payrollData));
      } else {
        setPayrollItems([]);
      }

      if (insuranceResponse.ok) {
        setInsurance(parseInsurance(insuranceData));
      }

      if (!payrollResponse.ok || !insuranceResponse.ok) {
        setErrorMessage("Sebagian data payroll atau asuransi belum bisa dimuat dari server.");
      }
    } catch (error) {
      console.error(error);
      setPayrollItems([]);
      setErrorMessage("Gagal memuat data payroll dan asuransi.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openPayrollDetail = (item: PayrollItem) => {
    router.push({
      pathname: "/employment/payroll-detail",
      params: {
        id: item.id,
      },
    });
  };

  return (
    <AccountPageShell title="Payroll & Asuransi" subtitle="Akses ringkasan gaji dan benefit pegawai">
      <View style={styles.notificationSummary}>
        <View style={styles.notificationTitleRow}>
          <Text style={styles.notificationSummaryTitle}>Asuransi</Text>
          <View style={styles.notificationBadge}>
            <Text style={styles.notificationBadgeText}>{insurance.status}</Text>
          </View>
        </View>
        <Text style={styles.notificationSummaryText}>
          {insurance.provider}
        </Text>
        <View style={styles.detailGrid}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Jenis</Text>
            <Text style={styles.detailValue}>{insurance.type}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>No. Polis</Text>
            <Text style={styles.detailValue}>{insurance.policyNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>No. Peserta</Text>
            <Text style={styles.detailValue}>{insurance.memberNumber}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Berlaku Sampai</Text>
            <Text style={styles.detailValue}>{insurance.validUntil}</Text>
          </View>
        </View>
      </View>

      {errorMessage ? (
        <View style={styles.helperCard}>
          <Text style={styles.helperText}>{errorMessage}</Text>
          <Pressable style={[styles.button, styles.smallButton]} onPress={loadData}>
            <Text style={styles.buttonText}>Muat Ulang</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={styles.payrollList}>
        {loading ? <ActivityIndicator style={{ paddingVertical: 24 }} color="#005ebe" /> : null}

        {!loading && payrollItems.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada data payroll.</Text>
        ) : null}

        {!loading
          ? payrollItems.map((item) => (
              <View
                key={item.id}
                style={styles.payrollMonthCard}
              >
                <View style={styles.payrollCardHeader}>
                  <View>
                    <Text style={styles.payrollPeriodLabel}>Periode Gaji</Text>
                    <Text style={styles.payrollPeriodTitle}>{item.period}</Text>
                  </View>
                  <Text style={styles.payrollStatusText}>{item.status}</Text>
                </View>

                <View style={styles.payrollSummaryRow}>
                  <View>
                    <Text style={styles.detailLabel}>Total Gaji</Text>
                    <Text style={styles.payrollAmountText}>{item.amount}</Text>
                  </View>
                  <Pressable style={styles.outlineButton} onPress={() => openPayrollDetail(item)}>
                    <Text style={styles.outlineButtonText}>Detail</Text>
                  </Pressable>
                </View>
              </View>
            ))
          : null}
      </View>
    </AccountPageShell>
  );
}
