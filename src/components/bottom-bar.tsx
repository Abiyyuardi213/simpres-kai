import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Platform, StyleSheet, Text, TouchableOpacity, View } from "react-native";

const SUPABASE_FONT = Platform.select({
  web: '"Circular Std", Circular, Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  default: undefined,
});

export const BOTTOM_BAR_ITEMS = [
  {
    key: "beranda",
    label: "Beranda",
    icon: { ios: "house.fill", android: "home", web: "home" },
    route: "/dashboard",
  },
  {
    key: "presensi",
    label: "Presensi",
    icon: { ios: "checkmark.circle.fill", android: "fact_check", web: "fact_check" },
    route: "/dashboard/presensi",
  },
  {
    key: "riwayat",
    label: "Riwayat",
    icon: { ios: "clock.arrow.circlepath", android: "history", web: "history" },
    route: "/dashboard/riwayat",
  },
  {
    key: "profil",
    label: "Profil",
    icon: { ios: "person.crop.circle.fill", android: "account_circle", web: "account_circle" },
    route: "/dashboard/profile",
  },
] as const;

export type BottomBarKey = (typeof BOTTOM_BAR_ITEMS)[number]["key"];

type BottomBarProps = {
  activeMenu: BottomBarKey;
};

export function BottomBar({ activeMenu }: BottomBarProps) {
  return (
    <View style={styles.bottomBar}>
      {BOTTOM_BAR_ITEMS.map((item) => {
        const isActive = activeMenu === item.key;
        const itemColor = isActive ? "#005ebe" : "#8a8a8a";

        return (
          <TouchableOpacity
            key={item.key}
            style={styles.bottomBarItem}
            onPress={() => {
              if (activeMenu !== item.key) {
                router.push(item.route);
              }
            }}
            activeOpacity={0.75}
          >
            <View style={[styles.bottomBarIndicator, isActive && styles.bottomBarIndicatorActive]} />
            <SymbolView
              name={item.icon}
              tintColor={itemColor}
              size={24}
              fallback={
                <Text style={[styles.bottomBarFallbackIcon, { color: itemColor }]}>
                  {item.label.charAt(0)}
                </Text>
              }
            />
            <Text style={[styles.bottomBarText, isActive && styles.bottomBarTextActive]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 84,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 14,
    backgroundColor: "#ffffff",
    borderTopWidth: 1,
    borderTopColor: "#e8e8e8",
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 12,
  },
  bottomBarItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  bottomBarIndicator: {
    width: 28,
    height: 4,
    borderRadius: 2,
    backgroundColor: "transparent",
  },
  bottomBarIndicatorActive: {
    backgroundColor: "#005ebe",
  },
  bottomBarText: {
    fontFamily: SUPABASE_FONT,
    color: "#8a8a8a",
    fontSize: 12,
    fontWeight: "600",
  },
  bottomBarTextActive: {
    color: "#005ebe",
    fontWeight: "700",
  },
  bottomBarFallbackIcon: {
    fontFamily: SUPABASE_FONT,
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
  },
});
