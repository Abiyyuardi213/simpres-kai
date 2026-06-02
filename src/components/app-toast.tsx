import { Platform, StyleSheet, Text, View } from "react-native";

import type { ToastType } from "@/services/toast-service";

const SUPABASE_FONT = Platform.select({
  web: '"Circular Std", Circular, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  default: undefined,
});

type AppToastProps = {
  message: string;
  type?: ToastType;
  visible: boolean;
};

export function AppToast({ message, type = "success", visible }: AppToastProps) {
  if (!visible) {
    return null;
  }

  return (
    <View style={[styles.toast, type === "success" ? styles.toastSuccess : styles.toastError]}>
      <Text style={styles.toastText}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: "absolute",
    top: 20,
    alignSelf: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    zIndex: 1000,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    minWidth: 250,
  },
  toastSuccess: {
    backgroundColor: "#10B981",
  },
  toastError: {
    backgroundColor: "#EF4444",
  },
  toastText: {
    fontFamily: SUPABASE_FONT,
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    width: "100%",
  },
});
