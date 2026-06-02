import { Image, Text, TouchableOpacity, View } from "react-native";
import { SymbolView } from "expo-symbols";
import type { ComponentProps } from "react";
import { router } from "expo-router";

import type { EmployeeProfile } from "@/services/auth-service";
import { dashboardViewStyles as styles } from "./dashboard-view-styles";

type ProfilViewProps = {
  employeeProfile: EmployeeProfile;
  onLogoutPress: () => void;
};

type ProfileMenuItem = {
  icon: ComponentProps<typeof SymbolView>["name"];
  disabled?: boolean;
  route?:
    | "/account/contact-security"
    | "/account/change-password"
    | "/account/notifications"
    | "/app/about"
    | "/app/help"
    | "/app/privacy-policy"
    | "/employment/job-history"
    | "/employment/payroll-insurance";
  title: string;
  subtitle: string;
};

type ProfileMenuSection = {
  title: string;
  items: ProfileMenuItem[];
};

const PROFILE_MENU_SECTIONS: ProfileMenuSection[] = [
  {
    title: "Akun",
    items: [
      {
        icon: { ios: "envelope", android: "mail", web: "mail" },
        route: "/account/contact-security",
        title: "Kontak & Keamanan",
        subtitle: "Kelola email, nomor handphone, dan keamanan akun",
      },
      {
        icon: { ios: "lock", android: "lock", web: "lock" },
        route: "/account/change-password",
        title: "Ubah Password",
        subtitle: "Perbarui password akses aplikasi",
      },
      {
        icon: { ios: "bell", android: "notifications", web: "notifications" },
        route: "/account/notifications",
        title: "Notifikasi",
        subtitle: "Atur pengingat dan informasi sistem",
      },
    ],
  },
  {
    title: "Kepegawaian",
    items: [
      {
        disabled: true,
        icon: { ios: "doc.text", android: "description", web: "description" },
        title: "Dokumen Pegawai",
        subtitle: "Belum tersedia pada sistem web",
      },
      {
        icon: { ios: "arrow.left.arrow.right", android: "sync_alt", web: "sync_alt" },
        route: "/employment/job-history",
        title: "Riwayat Jabatan",
        subtitle: "Pantau mutasi dan riwayat posisi",
      },
      {
        icon: { ios: "creditcard", android: "payments", web: "payments" },
        route: "/employment/payroll-insurance",
        title: "Payroll & Asuransi",
        subtitle: "Akses ringkasan gaji dan benefit pegawai",
      },
    ],
  },
  {
    title: "Aplikasi",
    items: [
      {
        icon: { ios: "questionmark.circle", android: "help", web: "help" },
        route: "/app/help",
        title: "Bantuan",
        subtitle: "Hubungi admin atau pusat bantuan",
      },
      {
        icon: { ios: "shield", android: "verified_user", web: "verified_user" },
        route: "/app/privacy-policy",
        title: "Kebijakan Privasi",
        subtitle: "Baca kebijakan dan penggunaan data",
      },
      {
        icon: { ios: "info.circle", android: "info", web: "info" },
        route: "/app/about",
        title: "Tentang Aplikasi",
        subtitle: "Versi dan informasi Hadir KAI",
      },
    ],
  },
];

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}

function formatBirthInfo(employeeProfile: EmployeeProfile) {
  const birthPlace = employeeProfile.birthPlace?.toUpperCase();
  const birthDate = employeeProfile.birthDate;

  if (birthPlace && birthDate) {
    return `${birthPlace}, ${birthDate}`;
  }

  return birthPlace || birthDate || "-";
}

function ProfileMenuSection({ items, title }: ProfileMenuSection) {
  return (
    <View style={styles.profileMenuCard}>
      <Text style={styles.profileMenuSectionTitle}>{title}</Text>

      {items.map((item, index) => (
        <TouchableOpacity
          key={item.title}
          style={[
            styles.profileMenuItem,
            index < items.length - 1 && styles.profileMenuItemBorder,
          ]}
          onPress={() => {
            if (item.route && !item.disabled) {
              router.push(item.route);
            }
          }}
          disabled={item.disabled}
          activeOpacity={0.75}
        >
          <View style={styles.profileMenuIcon}>
            <SymbolView name={item.icon} size={20} tintColor="#005ebe" />
          </View>

          <View style={styles.profileMenuText}>
            <Text style={styles.profileMenuTitle}>{item.title}</Text>
            <Text style={styles.profileMenuSubtitle}>{item.subtitle}</Text>
          </View>

          <SymbolView
            name={{ ios: "chevron.right", android: "chevron_right", web: "chevron_right" }}
            size={18}
            tintColor="#a0a7b5"
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function ProfilView({ employeeProfile, onLogoutPress }: ProfilViewProps) {
  const initials = getInitials(employeeProfile.name) || "KAI";
  const personalInfo = [
    { label: "NIK (KTP)", value: employeeProfile.nik || "-" },
    { label: "TEMPAT, TGL LAHIR", value: formatBirthInfo(employeeProfile) },
    { label: "JENIS KELAMIN", value: employeeProfile.gender || "-" },
    { label: "AGAMA", value: employeeProfile.religion || "-" },
    { label: "ALAMAT LENGKAP", value: employeeProfile.address || "-" },
  ];

  return (
    <>
      <View style={styles.welcomeSection}>
        <Text style={styles.title}>Profil</Text>
        <Text style={styles.subtitle}>Informasi akun dan akses aplikasi.</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.employeeCard}>
          <View style={styles.profilePhotoWrap}>
            {employeeProfile.photoUrl ? (
              <Image
                source={{ uri: employeeProfile.photoUrl }}
                style={styles.profilePhoto}
                resizeMode="cover"
              />
            ) : (
              <Text style={styles.profileInitials}>{initials}</Text>
            )}
          </View>

          <Text style={styles.employeeName}>{employeeProfile.name}</Text>
          <Text style={styles.employeeNip}>{employeeProfile.nip}</Text>

          <View style={styles.positionBadge}>
            <Text style={styles.positionText}>{employeeProfile.position.toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.securityNoteCard}>
          <SymbolView
            name={{ ios: "info.circle", android: "info", web: "info" }}
            size={22}
            tintColor="#667085"
          />
          <View style={styles.securityNoteContent}>
            <Text style={styles.securityNoteTitle}>Catatan Keamanan</Text>
            <Text style={styles.securityNoteText}>
              Pastikan email dan nomor handphone Anda tetap aktif untuk keperluan notifikasi sistem dan pemulihan akun.
            </Text>
          </View>
        </View>

        <View style={styles.personalInfoCard}>
          <View style={styles.personalInfoHeader}>
            <SymbolView
              name={{ ios: "person", android: "person", web: "person" }}
              size={22}
              tintColor="#8a94a6"
            />
            <Text style={styles.personalInfoTitle}>Informasi Pribadi</Text>
          </View>

          <View style={styles.personalInfoList}>
            {personalInfo.map((item) => (
              <View key={item.label} style={styles.personalInfoItem}>
                <Text style={styles.personalInfoLabel}>{item.label}</Text>
                <Text style={styles.personalInfoValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {PROFILE_MENU_SECTIONS.map((section) => (
          <ProfileMenuSection key={section.title} {...section} />
        ))}

        <TouchableOpacity style={styles.logoutButton} onPress={onLogoutPress} activeOpacity={0.8}>
          <Text style={styles.logoutButtonText}>Keluar / Logout</Text>
        </TouchableOpacity>
      </View>
    </>
  );
}
