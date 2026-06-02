import { Modal, Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const SUPABASE_FONT = Platform.select({
  web: '"Circular Std", Circular, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  default: undefined,
});

type LogoutConfirmationModalProps = {
  onCancel: () => void;
  onConfirm: () => void;
  visible: boolean;
};

export function LogoutConfirmationModal({
  onCancel,
  onConfirm,
  visible,
}: LogoutConfirmationModalProps) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={onCancel}>
        <View style={styles.modalContainer}>
          <View style={styles.modalIconContainer}>
            <Text style={styles.modalIcon}>!</Text>
          </View>

          <Text style={styles.modalTitle}>Konfirmasi Logout</Text>
          <Text style={styles.modalMessage}>
            Apakah Anda yakin ingin keluar dari sesi ini?{"\n"}Anda perlu login kembali untuk mengakses aplikasi.
          </Text>

          <View style={styles.modalActions}>
            <TouchableOpacity style={styles.modalCancelButton} onPress={onCancel} activeOpacity={0.8}>
              <Text style={styles.modalCancelText}>Batal</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.modalLogoutButton} onPress={onConfirm} activeOpacity={0.8}>
              <Text style={styles.modalLogoutText}>Ya, Keluar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  modalContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 28,
    width: "100%",
    maxWidth: 380,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 40,
    elevation: 10,
  },
  modalIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FEF3C7",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  modalIcon: {
    fontFamily: SUPABASE_FONT,
    fontSize: 28,
    color: "#92400E",
    fontWeight: "700",
  },
  modalTitle: {
    fontFamily: SUPABASE_FONT,
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginBottom: 10,
    textAlign: "center",
    letterSpacing: -0.3,
  },
  modalMessage: {
    fontFamily: SUPABASE_FONT,
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  modalActions: {
    flexDirection: "row",
    gap: 12,
    width: "100%",
  },
  modalCancelButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e0e0e0",
    alignItems: "center",
    justifyContent: "center",
  },
  modalCancelText: {
    fontFamily: SUPABASE_FONT,
    color: "#555",
    fontSize: 15,
    fontWeight: "600",
  },
  modalLogoutButton: {
    flex: 1,
    height: 48,
    borderRadius: 8,
    backgroundColor: "#e74c3c",
    alignItems: "center",
    justifyContent: "center",
  },
  modalLogoutText: {
    fontFamily: SUPABASE_FONT,
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },
});
