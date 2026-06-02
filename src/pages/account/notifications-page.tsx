import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

import {
  AppNotification,
  getNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
  parseNotifications,
} from "@/services/notifications-service";
import { accountPageStyles as styles } from "./account-page-styles";
import { AccountPageShell } from "./account-page-shell";

export function NotificationsPage() {
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const loadNotifications = useCallback(async () => {
    setErrorMessage("");
    setLoading(true);

    try {
      const response = await getNotifications();
      const data = await response.json();

      if (!response.ok) {
        setErrorMessage("Gagal memuat notifikasi dari server.");
        return;
      }

      setNotifications(parseNotifications(data));
    } catch (error) {
      console.error(error);
      setErrorMessage("Koneksi notifikasi bermasalah. Coba muat ulang.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  const handleReadNotification = async (id: string) => {
    setNotifications((current) =>
      current.map((item) => (item.id === id ? { ...item, read: true } : item))
    );

    try {
      await markNotificationAsRead(id);
    } catch (error) {
      console.error(error);
    }
  };

  const handleReadAll = async () => {
    try {
      await markAllNotificationsAsRead();
      setNotifications((current) => current.map((item) => ({ ...item, read: true })));
    } catch (error) {
      console.error(error);
    }
  };

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return (
    <AccountPageShell title="Notifikasi" subtitle="Atur pengingat dan informasi sistem">
      <View style={styles.notificationSummary}>
        <Text style={styles.notificationSummaryTitle}>Semua Notifikasi</Text>
        <Text style={styles.notificationSummaryText}>
          {unreadCount > 0 ? `${unreadCount} notifikasi belum dibaca` : "Semua notifikasi sudah dibaca"}
        </Text>
      </View>

      <View style={styles.notificationCard}>
        {loading ? <ActivityIndicator style={{ paddingVertical: 24 }} color="#005ebe" /> : null}

        {!loading && errorMessage ? (
          <View>
            <Text style={styles.emptyText}>{errorMessage}</Text>
            <TouchableOpacity style={[styles.button, { margin: 16 }]} onPress={loadNotifications} activeOpacity={0.8}>
              <Text style={styles.buttonText}>Muat Ulang</Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {!loading && !errorMessage && notifications.length === 0 ? (
          <Text style={styles.emptyText}>Belum ada notifikasi.</Text>
        ) : null}

        {!loading && !errorMessage
          ? 
          notifications.map((notification, index) => (
            <TouchableOpacity
              key={notification.id}
              style={[
                styles.notificationItem,
                !notification.read ? styles.notificationItemUnread : null,
                index < notifications.length - 1 ? styles.notificationBorder : null,
              ]}
              onPress={() => handleReadNotification(notification.id)}
              activeOpacity={0.75}
            >
              <View style={styles.notificationTitleRow}>
                <Text style={styles.notificationTitle}>{notification.title}</Text>
                {!notification.read ? (
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>Baru</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.notificationMessage}>{notification.message}</Text>
              {notification.createdAt ? (
                <Text style={styles.notificationDate}>{notification.createdAt}</Text>
              ) : null}
            </TouchableOpacity>
          ))
          : null}
      </View>

      <TouchableOpacity
        style={[styles.button, { marginTop: 14 }, notifications.length === 0 ? styles.buttonDisabled : null]}
        onPress={handleReadAll}
        disabled={notifications.length === 0}
        activeOpacity={0.8}
      >
        <Text style={styles.buttonText}>Tandai Semua Dibaca</Text>
      </TouchableOpacity>
    </AccountPageShell>
  );
}
