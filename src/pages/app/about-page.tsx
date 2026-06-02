import { StaticInfoPage } from "./static-info-page";

export function AboutPage() {
  return (
    <StaticInfoPage
      title="Tentang Aplikasi"
      subtitle="Versi dan informasi Hadir KAI"
      sections={[
        {
          title: "Hadir KAI",
          body: [
            "Hadir KAI adalah aplikasi mobile kepegawaian untuk membantu pegawai mengakses informasi presensi, profil, riwayat jabatan, payroll, asuransi, dan notifikasi HRIS.",
            "Aplikasi ini dirancang agar data kepegawaian lebih mudah dipantau melalui perangkat mobile.",
          ],
        },
        {
          title: "Fitur Utama",
          body: [
            "Fitur yang tersedia meliputi login pegawai, dashboard, presensi, riwayat, profil pegawai, kontak dan keamanan, notifikasi, riwayat jabatan, serta payroll dan asuransi.",
          ],
        },
        {
          title: "Versi Aplikasi",
          body: [
            "Versi: 1.0.0",
            "Lingkungan API: HRIS KAI Mobile",
            "Tanggal informasi: Juni 2026",
          ],
        },
        {
          title: "Pengembangan",
          body: [
            "Aplikasi ini terhubung dengan layanan HRIS untuk mengambil data pegawai secara real sesuai hak akses pengguna yang sedang login.",
          ],
        },
      ]}
    />
  );
}
