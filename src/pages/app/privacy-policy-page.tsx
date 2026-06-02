import { StaticInfoPage } from "./static-info-page";

export function PrivacyPolicyPage() {
  return (
    <StaticInfoPage
      title="Kebijakan Privasi"
      subtitle="Kebijakan dan penggunaan data"
      sections={[
        {
          title: "Data yang Digunakan",
          body: [
            "Aplikasi menggunakan data pegawai seperti nama, NIP, jabatan, kontak, foto profil, informasi presensi, riwayat jabatan, payroll, dan notifikasi yang tersedia melalui sistem HRIS.",
            "Data tersebut digunakan untuk menampilkan layanan kepegawaian dan membantu pegawai memantau informasi pribadi secara mandiri.",
          ],
        },
        {
          title: "Tujuan Pemrosesan",
          body: [
            "Data diproses untuk autentikasi, validasi sesi pengguna, penampilan profil, presensi, riwayat pekerjaan, informasi gaji, asuransi, dan pengiriman notifikasi sistem.",
            "Aplikasi tidak ditujukan untuk membagikan data pegawai kepada pihak di luar kebutuhan operasional HRIS.",
          ],
        },
        {
          title: "Keamanan Akun",
          body: [
            "Token akses digunakan untuk mengamankan permintaan API. Jangan membagikan password, token, atau perangkat yang sedang login kepada pihak lain.",
            "Segera ubah password dan hubungi admin jika terdapat indikasi akses tidak sah pada akun Anda.",
          ],
        },
        {
          title: "Pembaruan Kebijakan",
          body: [
            "Kebijakan ini dapat diperbarui mengikuti perubahan kebutuhan aplikasi, regulasi, dan tata kelola data perusahaan.",
          ],
        },
      ]}
    />
  );
}
