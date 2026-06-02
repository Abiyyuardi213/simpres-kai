import { StaticInfoPage } from "./static-info-page";

export function HelpPage() {
  return (
    <StaticInfoPage
      title="Bantuan"
      subtitle="Hubungi admin atau pusat bantuan"
      sections={[
        {
          title: "Pusat Bantuan",
          body: [
            "Gunakan halaman ini sebagai panduan awal saat mengalami kendala akses, presensi, profil pegawai, payroll, atau notifikasi aplikasi.",
            "Untuk masalah data kepegawaian, pastikan NIP, nama, jabatan, email, dan nomor handphone Anda sudah sesuai dengan data HRIS.",
          ],
        },
        {
          title: "Kendala Login",
          body: [
            "Pastikan NIP dan password yang dimasukkan benar. Jika lupa password atau akun terkunci, hubungi admin HRIS untuk proses reset akses.",
            "Aktifkan opsi Ingat Saya hanya pada perangkat pribadi agar akses aplikasi tetap aman.",
          ],
        },
        {
          title: "Kendala Presensi",
          body: [
            "Jika tombol presensi tidak aktif, periksa koneksi internet dan pastikan sesi login masih valid.",
            "Apabila data presensi tidak sesuai, simpan bukti pendukung lalu hubungi admin atau bagian terkait untuk verifikasi.",
          ],
        },
        {
          title: "Kontak Admin",
          body: [
            "Silakan hubungi admin HRIS atau unit SDM setempat untuk bantuan lanjutan terkait akun, data pegawai, dan informasi payroll.",
          ],
        },
      ]}
    />
  );
}
