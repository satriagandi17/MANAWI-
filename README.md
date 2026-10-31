# MANAWI — Sistem Peminjaman Barang Komunitas Mahasiswa

Aplikasi web peminjaman barang antar-mahasiswa dengan prinsip ekonomi berbagi (*sharing economy*), jaminan verifikasi KTM digital, dan sistem desain mengadopsi standar **Airbnb** (*Quiet white gallery wall with one coral-red bookmark*).

---

## 🎨 Konsep Desain (Berdasarkan `DESIGN (1).md`)

- **Palette**:
  - `Rausch` (`#ff385c`): Aksen brand pada logo, submit pencarian, dan wishlist aktif.
  - `Hof` (`#222222`): Teks utama, heading, dan tombol aksi non-brand (*Inverse Button*).
  - `Foggy` (`#6a6a6a`): Teks sekunder dan metadata.
  - `Faint` (`#f7f7f7`): Kanvas latar belakang halaman & footer.
  - `White` (`#ffffff`): Permukaan kartu, floating search bar, dan modal.
- **Tipografi**: Skala proporsional berbasis `14px` body, `16px` UI, `22px` heading seksi dengan tracking ketat `-0.02em`, dan `28px` judul halaman.
- **Bentuk (Shapes)**:
  - Radius `12px` untuk kartu listing dan gambar rasio 1:1 *full-bleed*.
  - Radius `9999px` (*full-pill / circular*) untuk Search Bar Capsule, badges, dan tombol navigasi bundar.
  - Radius `8px` untuk input form dan tombol sekunder.

---

## 🚀 Fitur Lengkap (Berdasarkan PRD)

1. **Layar 1 — Landing Page & Autentikasi**:
   - Header tetap (*fixed 80px*) dengan logo Manawi & status login mahasiswa.
   - *Floating Search Capsule* (Where, When, Duration) dengan tombol submit sirkular Rausch `48px`.
   - Rekomendasi 3 pola jadwal kuliah: Minggu Ujian (kalkulator), Kuliah Pagi (HDMI & proyektor), dan Sesi Lab (jas lab & goggles).
   - Modal Autentikasi Multi-Opsi: Login Akun Mahasiswa (NIM + Password), 1-Click Google SSO, dan Registrasi Akun Baru.

2. **Layar 2 — Dashboard & Katalog Barang**:
   - Grid view kartu barang rasio 1:1 tanpa border, badge "Tamu Favorit", dan status TERSEDIA / DIPINJAM.
   - Informasi pemilik terpercaya lengkap dengan rating bintang (contoh: 4.9 ★) dan prodi.
   - Tombol toggle wishlist sirkular dan tombol langsung *Lihat Jadwal &rarr;*.
   - Filter instan berdasarkan kategori dan pencarian nama barang.

3. **Layar 3 — Detail Barang & Jadwal Ketersediaan**:
   - Foto barang resolusi penuh dan deskripsi kondisi kelayakan.
   - Kartu profil pemilik barang beserta lencana kepercayaan.
   - **Tabel Jadwal Slot Waktu per Jam (08.00 - 17.00)** yang interaktif: slot kosong dapat langsung diklik/dipilih oleh calon peminjam.
   - Tombol aksi: *Ajukan Peminjaman di Jam Ini*.

4. **Layar 4 — Formulir Peminjaman & Upload KTM**:
   - Data peminjam terisi otomatis (*auto-fill*) dari sesi akun yang sedang aktif.
   - Pemilihan titik temu COD di area kampus (GKB, Perpustakaan Pusat, Kantin FT, Student Center, dsb).
   - **Fitur Upload Foto KTM Langsung dari File Explorer / Galeri Lokal** dengan dukungan *Drag & Drop*, *Browse File*, dan *Live Image Preview*.
   - Tombol *Kirim Pengajuan Pinjam*.

5. **Layar 5 — Permintaan Masuk (Sisi Pemilik Barang)**:
   - Tabel manajemen pengajuan pinjaman dari mahasiswa lain.
   - Menampilkan reputasi peminjam (% ketepatan waktu pengembalian dan skor rating).
   - Tombol **Lihat Foto KTM** untuk memvalidasi kartu mahasiswa dalam pop-up modal.
   - Aksi cepat: tombol **Setujui** dan **Tolak**.

6. **Layar 6 — Pinjaman Saya & Sistem Hitung Mundur**:
   - **Banner Pengingat Otomatis** yang mencolok saat sisa waktu kurang dari 1 jam.
   - **Real-Time Countdown Timer** berdetik setiap detik (`HH:MM:SS`).
   - Progress bar tahapan peminjaman 3 langkah: `Disetujui` &rarr; `Sedang Dipinjam` &rarr; `Selesai & Beri Rating`.
   - Tombol konfirmasi pengembalian dan modal pemberian rating bintang 1–5 serta ulasan.

7. **Layar 7 — Kelola Barang Saya & Profil**:
   - Ringkasan profil mahasiswa (NIM, Prodi, status aktif, skor kepercayaan akumulasi).
   - Tombol **+ Tambah Barang Baru**: Modal lengkap dengan **fitur unggah foto barang dari File Explorer lokal** (*drag & drop* + *preview*).
   - Tabel inventaris milik pengguna dengan **Quick Toggle Switch** untuk mengubah status ketersediaan (*Tersedia* &harr; *Tidak Tersedia*) secara instan.

---

## 💻 Cara Menjalankan

Buka terminal di folder ini, lalu jalankan:
```bash
npm start
```
atau buka file `index.html` langsung di browser Anda.
