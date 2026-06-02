import { useEffect, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";

import { AccountPageShell } from "@/pages/account/account-page-shell";
import { accountPageStyles as styles } from "@/pages/account/account-page-styles";
import { getMutations, JobHistoryItem, parseJobHistory } from "@/services/employment-service";

export function JobHistoryPage() {
  const [items, setItems] = useState<JobHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const loadHistory = async () => {
      try {
        const response = await getMutations();
        const data = await response.json();

        if (response.ok && isMounted) {
          setItems(parseJobHistory(data));
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadHistory();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <AccountPageShell title="Riwayat Jabatan" subtitle="Pantau mutasi dan riwayat posisi">
      <View style={styles.notificationCard}>
        {loading ? <ActivityIndicator style={{ paddingVertical: 24 }} color="#005ebe" /> : null}

        {!loading && items.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada riwayat jabatan.</Text>
        ) : null}

        {!loading
          ? items.map((item, index) => (
              <View
                key={item.id}
                style={[
                  styles.notificationItem,
                  index < items.length - 1 ? styles.notificationBorder : null,
                ]}
              >
                <View style={styles.notificationTitleRow}>
                  <Text style={styles.notificationTitle}>{item.type}</Text>
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>{item.status}</Text>
                  </View>
                </View>
                <Text style={styles.notificationMessage}>
                  {item.fromPosition} → {item.position}
                </Text>
                <Text style={styles.notificationMessage}>Unit: {item.organization}</Text>
                <Text style={styles.notificationMessage}>Keterangan: {item.description}</Text>
                <Text style={styles.notificationDate}>{item.date}</Text>
              </View>
            ))
          : null}
      </View>
    </AccountPageShell>
  );
}
