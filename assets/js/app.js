/**
 * MANAWI — Sistem Peminjaman Barang Komunitas Mahasiswa
 * Core Application Engine & Reactive State Store
 * Follows Airbnb Style Reference (DESIGN.md) & PRD Specifications
 */

// ============================================================================
// Initial Mock Data & SVG Visual Assets
// ============================================================================

// Helper untuk encode SVG data URI agar bebas tanda kutip ganda yang merusak atribut HTML
const makeSvgUri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());

const SVG_ICONS = {
  calculator: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><rect x="80" y="60" width="240" height="280" rx="24" fill="#222222"/><rect x="110" y="90" width="180" height="60" rx="8" fill="#94a3b8"/><text x="270" y="132" font-family="monospace" font-size="28" font-weight="bold" fill="#0f172a" text-anchor="end">84.000</text><circle cx="130" cy="190" r="14" fill="#ff385c"/><circle cx="180" cy="190" r="14" fill="#475569"/><circle cx="230" cy="190" r="14" fill="#475569"/><circle cx="270" cy="190" r="14" fill="#3b82f6"/><circle cx="130" cy="240" r="14" fill="#475569"/><circle cx="180" cy="240" r="14" fill="#475569"/><circle cx="230" cy="240" r="14" fill="#475569"/><circle cx="270" cy="240" r="14" fill="#3b82f6"/><circle cx="130" cy="290" r="14" fill="#475569"/><circle cx="180" cy="290" r="14" fill="#475569"/><circle cx="230" cy="290" r="14" fill="#10b981"/><circle cx="270" cy="290" r="14" fill="#10b981"/></svg>`),
  projector: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><rect x="60" y="130" width="280" height="130" rx="16" fill="#ffffff" stroke="#ebebeb" stroke-width="4"/><circle cx="130" cy="195" r="45" fill="#222222"/><circle cx="130" cy="195" r="32" fill="#38bdf8"/><circle cx="130" cy="195" r="16" fill="#0284c7"/><rect x="220" y="170" width="90" height="12" rx="4" fill="#cbd5e1"/><rect x="220" y="195" width="60" height="12" rx="4" fill="#cbd5e1"/><line x1="80" y1="260" x2="70" y2="280" stroke="#222222" stroke-width="8" stroke-linecap="round"/><line x1="320" y1="260" x2="330" y2="280" stroke="#222222" stroke-width="8" stroke-linecap="round"/></svg>`),
  hdmi: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><path d="M80 180 C 120 80, 280 80, 320 180 C 340 240, 260 320, 160 300" fill="none" stroke="#222222" stroke-width="18" stroke-linecap="round"/><rect x="60" y="160" width="50" height="35" rx="6" fill="#475569"/><rect x="40" y="170" width="20" height="16" rx="2" fill="#eab308"/><text x="200" y="220" font-family="sans-serif" font-weight="bold" font-size="24" fill="#ff385c" text-anchor="middle">4K ULTRA HD</text></svg>`),
  camera: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><rect x="70" y="120" width="260" height="180" rx="20" fill="#222222"/><rect x="100" y="90" width="70" height="30" rx="6" fill="#334155"/><circle cx="220" cy="210" r="60" fill="#0f172a" stroke="#475569" stroke-width="6"/><circle cx="220" cy="210" r="38" fill="#ff385c"/><circle cx="205" cy="195" r="12" fill="#ffffff" opacity="0.8"/></svg>`),
  labcoat: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><path d="M120 100 L200 170 L280 100 L320 340 L80 340 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/><line x1="200" y1="170" x2="200" y2="340" stroke="#94a3b8" stroke-width="3" stroke-dasharray="6,6"/><circle cx="160" cy="110" r="26" fill="#38bdf8" opacity="0.6"/><circle cx="240" cy="110" r="26" fill="#38bdf8" opacity="0.6"/><line x1="186" y1="110" x2="214" y2="110" stroke="#222222" stroke-width="4"/></svg>`),
  mic: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><rect x="150" y="90" width="100" height="150" rx="16" fill="#222222"/><circle cx="200" cy="150" r="24" fill="#ff385c"/><rect x="180" y="240" width="40" height="40" fill="#475569"/><circle cx="200" cy="300" r="18" fill="#222222"/><path d="M170 330 C 170 360, 230 360, 230 330" fill="none" stroke="#222222" stroke-width="6"/></svg>`),
  pointer: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><rect x="175" y="70" width="50" height="250" rx="25" fill="#1e293b"/><circle cx="200" cy="115" r="9" fill="#ef4444"/><circle cx="200" cy="165" r="14" fill="#3b82f6"/><rect x="188" y="210" width="24" height="28" rx="6" fill="#64748b"/><rect x="188" y="250" width="24" height="28" rx="6" fill="#64748b"/><text x="200" y="360" font-family="sans-serif" font-weight="bold" font-size="18" fill="#ef4444" text-anchor="middle">WIRELESS PRESENTER</text></svg>`),
  adapter: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="#f7f7f7"><rect width="400" height="400" fill="#f0f2f5"/><rect x="110" y="140" width="180" height="110" rx="16" fill="#334155"/><rect x="130" y="200" width="40" height="12" rx="3" fill="#0f172a"/><rect x="180" y="200" width="40" height="12" rx="3" fill="#0f172a"/><rect x="230" y="200" width="40" height="12" rx="3" fill="#0f172a"/><path d="M200 140 L200 70 L240 70" fill="none" stroke="#334155" stroke-width="12" stroke-linecap="round"/><rect x="240" y="62" width="28" height="16" rx="4" fill="#94a3b8"/><text x="200" y="300" font-family="sans-serif" font-weight="bold" font-size="18" fill="#38bdf8" text-anchor="middle">TYPE-C HUB 8-IN-1</text></svg>`),
  ktmDefault: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="500" height="320" viewBox="0 0 500 320" fill="#ffffff"><rect width="500" height="320" rx="16" fill="#1e293b"/><rect x="20" y="20" width="460" height="60" rx="8" fill="#ff385c"/><text x="40" y="56" font-family="sans-serif" font-weight="bold" font-size="20" fill="#ffffff">KARTU TANDA MAHASISWA</text><rect x="40" y="110" width="110" height="140" rx="8" fill="#cbd5e1"/><circle cx="95" cy="160" r="35" fill="#64748b"/><path d="M55 235 C55 200, 135 200, 135 235 Z" fill="#64748b"/><text x="180" y="140" font-family="sans-serif" font-weight="bold" font-size="16" fill="#ffffff">Ahmad Farhan</text><text x="180" y="170" font-family="sans-serif" font-size="14" fill="#94a3b8">NIM: 230411100055</text><text x="180" y="200" font-family="sans-serif" font-size="14" fill="#94a3b8">Teknik Industri</text><text x="180" y="230" font-family="sans-serif" font-weight="bold" font-size="12" fill="#10b981">VERIFIED STUDENT ID</text></svg>`)
};

/**
 * Kompres file gambar menggunakan Canvas dan FileReader ke Base64 JPEG ringan (~50-80KB)
 */
function fileToCompressedDataUrl(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error("File tidak ditemukan"));
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Gagal membaca gambar"));
      img.onload = () => {
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL("image/jpeg", quality);
        resolve(dataUrl);
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Panggil ulang renderer Lucide Icons untuk semua elemen dinamis
 */
function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    try {
      window.lucide.createIcons({
        attrs: {
          'stroke-width': 1.75
        }
      });
    } catch (err) {
      console.warn("Lucide createIcons notice:", err);
    }
  }
}

/**
 * Sanitizer URL gambar untuk mencegah tag <img> pecah atau membocorkan atribut kode HTML
 */
function cleanImageUrl(url) {
  if (!url) return "https://placehold.co/400x400/f1f5f9/64748b?text=Barang";
  if (typeof url === "string") {
    // Tangani invalid blob URL yang mati saat refresh
    if (url.startsWith("blob:")) {
      return "https://placehold.co/400x400/f1f5f9/64748b?text=Barang";
    }
    // Jika Base64 data URL (JPEG/PNG/WebP), kembalikan langsung tanpa di-corrupt
    if (url.startsWith("data:image/jpeg") || url.startsWith("data:image/png") || url.startsWith("data:image/webp")) {
      return url;
    }
    // Tangani data URI SVG unencoded yang mengandung karakter kutip atau kurung siku
    if (url.startsWith("data:image/svg+xml;utf8,<svg") || url.startsWith("data:image/svg+xml,<svg")) {
      const rawSvg = url.replace(/^data:image\/svg\+xml(;utf8)?,/, "");
      return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(rawSvg);
    }
    // Jika data URI mengandung tanda kutip ganda mentah
    if (url.startsWith("data:image/svg+xml") && url.includes('"')) {
      const parts = url.split(",");
      const header = parts[0];
      const body = parts.slice(1).join(",");
      return header + "," + encodeURIComponent(decodeURIComponent(body));
    }
    // Bersihkan tanda kutip ganda jika URL berupa link biasa
    return url.replace(/"/g, "&quot;");
  }
  return String(url);
}

/**
 * Konversi nomor telepon lokal/internasional ke format standar WhatsApp internasional (628...)
 */
function formatWhatsAppPhone(phone) {
  if (!phone) return "";
  let cleaned = phone.toString().replace(/[^0-9]/g, '');
  if (cleaned.startsWith('0')) {
    cleaned = '62' + cleaned.substring(1);
  } else if (cleaned.startsWith('8')) {
    cleaned = '62' + cleaned;
  }
  return cleaned;
}

/**
 * Format link direct WhatsApp wa.me dengan nomor dan pesan terenkripsi URL
 */
function formatWhatsAppLink(phone, message) {
  const formattedPhone = formatWhatsAppPhone(phone);
  if (!formattedPhone) return "#";
  const encodedMsg = encodeURIComponent(message || '');
  return `https://wa.me/${formattedPhone}?text=${encodedMsg}`;
}

const DEFAULT_STATE = {
  currentUser: {
    id: null,
    name: "Tamu",
    nim: "",
    prodi: "",
    whatsapp: "081234567890",
    rating: 5.0,
    onTimeRate: "100%",
    avatar: "T",
    isLoggedIn: false
  },
  items: [
    {
      id: "item-1",
      title: "Kalkulator Ilmiah TI-84 Plus CE",
      category: "Alat Tulis/Hitung",
      status: "Tersedia",
      isFavorite: true,
      owner: {
        id: "owner-sarah",
        name: "Sarah Amalia",
        nim: "220411100012",
        prodi: "Sistem Informasi",
        whatsapp: "081234567001",
        rating: 4.9,
        reviews: 24
      },
      image: SVG_ICONS.calculator,
      description: "Kalkulator grafik Texas Instruments TI-84 Plus CE dengan layar warna beresolusi tinggi. Sangat cocok untuk praktikum Statistika, Kalkulus, dan persiapan Ujian Akhir Semester. Baterai awet dan sudah include kabel charger.",
      locationDefault: "Gedung Kuliah Bersama (GKB) Lt. 2",
      slots: [
        { time: "08:00 - 09:00", available: true },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: false },
        { time: "11:00 - 12:00", available: false },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: true },
        { time: "16:00 - 17:00", available: true }
      ]
    },
    {
      id: "item-2",
      title: "Proyektor Mini Epson EB-E500 3300 Lumens",
      category: "Multimedia",
      status: "Tersedia",
      isFavorite: false,
      owner: {
        id: "owner-dimas",
        name: "Dimas Pratama",
        nim: "210411100045",
        prodi: "Teknik Elektro",
        whatsapp: "081234567002",
        rating: 5.0,
        reviews: 31
      },
      image: SVG_ICONS.projector,
      description: "Proyektor Epson 3300 Lumens tajam dan jernih untuk ruang kelas maupun auditorium kecil. Termasuk tas jinjing, kabel power 3 meter, dan remote control. Siap pakai untuk presentasi tugas akhir.",
      locationDefault: "Lobby Perpustakaan Pusat",
      slots: [
        { time: "08:00 - 09:00", available: false },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: true },
        { time: "11:00 - 12:00", available: true },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: false },
        { time: "16:00 - 17:00", available: true }
      ]
    },
    {
      id: "item-3",
      title: "Kabel HDMI 5m Ugreen Ultra HD 4K",
      category: "Kabel & Adapter",
      status: "Tersedia",
      isFavorite: true,
      owner: {
        id: "owner-roy",
        name: "Roy Kurniawan",
        nim: "230411100089",
        prodi: "Teknik Informatika",
        whatsapp: "081234567003",
        rating: 4.9,
        reviews: 18
      },
      image: SVG_ICONS.hdmi,
      description: "Kabel HDMI braided nilon tebal 5 meter Ugreen. Mendukung refresh rate tinggi dan resolusi hingga 4K 60Hz. Sangat fleksibel untuk menghubungkan laptop ke proyektor kelas yang jauh.",
      locationDefault: "Kantin Fakultas Teknik",
      slots: [
        { time: "08:00 - 09:00", available: true },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: true },
        { time: "11:00 - 12:00", available: true },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: true },
        { time: "16:00 - 17:00", available: true }
      ]
    },
    {
      id: "item-4",
      title: "Sony Alpha A6400 Mirrorless + Lens 16-50mm",
      category: "Multimedia",
      status: "Dipinjam",
      isFavorite: false,
      owner: {
        id: "owner-naufal",
        name: "Naufal Dzaki",
        nim: "220411100099",
        prodi: "Desain Komunikasi Visual",
        whatsapp: "081234567004",
        rating: 4.8,
        reviews: 42
      },
      image: SVG_ICONS.camera,
      description: "Kamera mirrorless Sony A6400 autofocus super cepat untuk dokumentasi kepanitiaan, konten video, atau liputan organisasi mahasiswa. Termasuk SD Card 64GB Sandisk Extreme Pro dan 2 baterai cadangan.",
      locationDefault: "Gedung UKM / Student Center",
      slots: [
        { time: "08:00 - 09:00", available: false },
        { time: "09:00 - 10:00", available: false },
        { time: "10:00 - 11:00", available: false },
        { time: "11:00 - 12:00", available: false },
        { time: "13:00 - 14:00", available: false },
        { time: "14:00 - 15:00", available: false },
        { time: "15:00 - 16:00", available: false },
        { time: "16:00 - 17:00", available: false }
      ]
    },
    {
      id: "item-5",
      title: "Jas Lab Kimia Putih (Size L) & Safety Goggles",
      category: "Laboratorium",
      status: "Tersedia",
      isFavorite: false,
      owner: {
        id: "owner-anisa",
        name: "Anisa Putri",
        nim: "230411100034",
        prodi: "Teknik Kimia",
        whatsapp: "081234567005",
        rating: 4.9,
        reviews: 15
      },
      image: SVG_ICONS.labcoat,
      description: "Jas laboratorium katun tebal standar K3 ukuran L (bersih, sudah dicuci & disetrika rapi) lengkap dengan kacamata pelindung (safety goggles anti-fog). Wajib untuk praktikum kimia dan biologi.",
      locationDefault: "Depan Lab Kimia Dasar",
      slots: [
        { time: "08:00 - 09:00", available: true },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: true },
        { time: "11:00 - 12:00", available: true },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: true },
        { time: "16:00 - 17:00", available: true }
      ]
    },
    {
      id: "item-6",
      title: "Mic Wireless Lavalier Boya BY-V20 Type-C",
      category: "Elektronik",
      status: "Tersedia",
      isFavorite: false,
      owner: {
        id: "owner-roy",
        name: "Roy Kurniawan",
        nim: "230411100089",
        prodi: "Teknik Informatika",
        whatsapp: "081234567003",
        rating: 4.9,
        reviews: 18
      },
      image: SVG_ICONS.mic,
      description: "Mikrofon wireless clip-on Boya Type-C dual transmitter. Jernih dengan noise cancellation aktif. Sangat bagus untuk rekaman presentasi video tugas atau podcast mahasiswa.",
      locationDefault: "Gedung Kuliah Bersama (GKB) Lt. 1",
      slots: [
        { time: "08:00 - 09:00", available: true },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: true },
        { time: "11:00 - 12:00", available: true },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: true },
        { time: "16:00 - 17:00", available: true }
      ]
    },
    {
      id: "item-7",
      title: "Laser Pointer Wireless Logitech R400",
      category: "Multimedia",
      status: "Tersedia",
      isFavorite: false,
      owner: {
        id: "owner-lintang",
        name: "Lintang Dwi",
        nim: "267006111004",
        prodi: "Teknik Informatika",
        whatsapp: "081234567007",
        rating: 5.0,
        reviews: 19
      },
      image: SVG_ICONS.pointer,
      description: "Wireless presenter remote control dengan pointer laser merah tajam. Plug and play USB receiver tanpa perlu install driver, jangkauan hingga 15 meter untuk presentasi tugas dan seminar.",
      locationDefault: "Gedung Kuliah Bersama (GKB) Lt. 3",
      slots: [
        { time: "08:00 - 09:00", available: true },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: true },
        { time: "11:00 - 12:00", available: true },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: true },
        { time: "16:00 - 17:00", available: true }
      ]
    },
    {
      id: "item-8",
      title: "USB-C Hub Multiport 8-in-1 Baseus Metal Gleam",
      category: "Kabel & Adapter",
      status: "Tersedia",
      isFavorite: true,
      owner: {
        id: "owner-azril",
        name: "Azril Valentino",
        nim: "267006111095",
        prodi: "Teknik Informatika",
        whatsapp: "081234567008",
        rating: 4.9,
        reviews: 27
      },
      image: SVG_ICONS.adapter,
      description: "Hub Type-C 8 port: HDMI 4K, 3x USB 3.0, SD/TF Card reader, RJ45 LAN Gigabit, dan PD 100W Charging. Sangat praktis untuk laptop modern yang minim port saat praktikum di kampus.",
      locationDefault: "Gedung Laboratorium Komputer",
      slots: [
        { time: "08:00 - 09:00", available: true },
        { time: "09:00 - 10:00", available: true },
        { time: "10:00 - 11:00", available: true },
        { time: "11:00 - 12:00", available: true },
        { time: "13:00 - 14:00", available: true },
        { time: "14:00 - 15:00", available: true },
        { time: "15:00 - 16:00", available: true },
        { time: "16:00 - 17:00", available: true }
      ]
    }
  ],
  incomingRequests: [
    {
      id: "req-demo-1",
      borrower: {
        id: "user-230411100055",
        name: "Ahmad Farhan",
        nim: "230411100055",
        prodi: "Teknik Industri",
        rating: 4.9,
        onTimeRate: "100%"
      },
      borrower_whatsapp: "081234567055",
      borrowerWa: "081234567055",
      kontak_peminjam: "081234567055",
      owner_whatsapp: "081234567003",
      ownerWa: "081234567003",
      kontak_pemilik: "081234567003",
      itemTitle: "Kabel HDMI 5m Ugreen Ultra HD 4K",
      itemId: "item-3",
      ownerId: "owner-roy",
      ownerNim: "230411100089",
      ownerName: "Roy Kurniawan",
      timeDuration: "08:00 - 10:00",
      codLocation: "Kantin Fakultas Teknik",
      ktmPhoto: SVG_ICONS.ktmDefault,
      ktm_url: SVG_ICONS.ktmDefault,
      ktm_image: SVG_ICONS.ktmDefault,
      foto_ktm_url: SVG_ICONS.ktmDefault,
      status: "Menunggu",
      remainingSeconds: 3600
    },
    {
      id: "req-demo-2",
      borrower: {
        id: "user-230411100089",
        name: "Roy Kurniawan",
        nim: "230411100089",
        prodi: "Teknik Informatika",
        rating: 5.0,
        onTimeRate: "100%"
      },
      borrower_whatsapp: "081234567003",
      borrowerWa: "081234567003",
      kontak_peminjam: "081234567003",
      owner_whatsapp: "081234567002",
      ownerWa: "081234567002",
      kontak_pemilik: "081234567002",
      itemTitle: "Proyektor Mini Epson EB-E500 3300 Lumens",
      itemId: "item-2",
      ownerId: "owner-dimas",
      ownerNim: "220411100045",
      ownerName: "Dimas Pratama",
      timeDuration: "13:00 - 15:00",
      codLocation: "Lobby Perpustakaan Pusat",
      ktmPhoto: SVG_ICONS.ktmDefault,
      ktm_url: SVG_ICONS.ktmDefault,
      ktm_image: SVG_ICONS.ktmDefault,
      foto_ktm_url: SVG_ICONS.ktmDefault,
      status: "Disetujui",
      remainingSeconds: 3560
    }
  ],
  activeLoan: null
};

// ============================================================================
// State Manager with LocalStorage Persistence (Zero Data Loss)
// ============================================================================

class AppStore {
  constructor() {
    const saved = localStorage.getItem("MANAWI_STATE_V2");
    if (saved) {
      try {
        this.state = JSON.parse(saved);
      } catch (e) {
        console.warn("Failed to parse local storage, resetting to default.", e);
        this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      }
    } else {
      this.state = JSON.parse(JSON.stringify(DEFAULT_STATE));
      this.save();
    }

    this.state.deletedItemIds = this.state.deletedItemIds || [];

    // Ensure default items exist on initial run (excluding items deliberately deleted by user)
    if (!this.state.items || this.state.items.length === 0) {
      this.state.items = [];
      DEFAULT_STATE.items.forEach(defItem => {
        if (!this.state.deletedItemIds.includes(defItem.id)) {
          this.state.items.push(defItem);
        }
      });
      this.save();
    }

    // Sanitize all item images to ensure no unescaped SVG quotes break HTML attributes
    if (this.state.items && Array.isArray(this.state.items)) {
      this.state.items.forEach(item => {
        if (item.image) {
          item.image = cleanImageUrl(item.image);
        }
      });
      this.save();
    }

    // Ensure default demo requests exist if empty
    if (!this.state.incomingRequests || this.state.incomingRequests.length === 0) {
      this.state.incomingRequests = JSON.parse(JSON.stringify(DEFAULT_STATE.incomingRequests));
      this.save();
    }

    // Clear stale non-Supabase / fake demo sessions on startup if stored
    if (this.state.currentUser && this.state.currentUser.isLoggedIn) {
      const uid = String(this.state.currentUser.id || "");
      const isValidUuid = uid.includes("-") && uid.length > 20 && !uid.startsWith("user-");
      if (!isValidUuid) {
        this.state.currentUser = JSON.parse(JSON.stringify(DEFAULT_STATE.currentUser));
        this.save();
      }
    }

    this.selectedItemId = "item-1";
    this.selectedTimeSlots = ["09:00 - 10:00"];
    this.uploadedKtmBase64 = null;
    this.uploadedKtmFile = null;
    this.uploadedItemPhotoBase64 = null;
    this.uploadedItemPhotoFile = null;
    this.currentCategoryFilter = "Semua";
    this.searchQuery = "";
  }

  save() {
    localStorage.setItem("MANAWI_STATE_V2", JSON.stringify(this.state));
  }

  isUserLoggedIn() {
    const u = this.state.currentUser;
    if (!u || !u.isLoggedIn || !u.id) return false;
    const uid = String(u.id);
    return uid.includes("-") && uid.length > 20 && !uid.startsWith("user-");
  }

  hasCompletedProfile() {
    const u = this.state.currentUser;
    return Boolean(
      this.isUserLoggedIn() &&
      u.name && u.name.trim() &&
      u.nim && u.nim.trim() &&
      u.prodi && u.prodi.trim() &&
      u.whatsapp && u.whatsapp.trim()
    );
  }

  getItem(id) {
    return this.state.items.find(i => i.id === id);
  }

  isItemOwnedByCurrentUser(item) {
    if (!this.isUserLoggedIn() || !item) return false;
    const user = this.state.currentUser;
    const itemOwnerId = item.owner_id || (item.owner && item.owner.id);
    if (user.id && itemOwnerId) {
      return itemOwnerId === user.id;
    }
    if (user.nim && item.owner && item.owner.nim && item.owner.nim !== "-") {
      return item.owner.nim === user.nim;
    }
    return false;
  }

  isRequestForCurrentUser(req) {
    if (!this.isUserLoggedIn() || !req) return false;
    const user = this.state.currentUser;
    if (req.ownerId && user.id && req.ownerId === user.id) return true;
    if (req.ownerNim && user.nim && req.ownerNim === user.nim) return true;
    const item = this.getItem(req.itemId);
    if (item && this.isItemOwnedByCurrentUser(item)) return true;
    return false;
  }

  getCurrentUserLoans() {
    if (!this.isUserLoggedIn()) return [];
    const user = this.state.currentUser;
    return this.state.incomingRequests.filter(req => {
      const isBorrower = (user.id && req.borrower && req.borrower.id === user.id) ||
                         (user.nim && req.borrower && req.borrower.nim === user.nim);
      return isBorrower && (req.status === 'Disetujui' || req.status === 'Sedang Dipinjam');
    });
  }

  getFavoriteItemIds() {
    if (!this.isUserLoggedIn()) return [];
    const user = this.state.currentUser;
    const userKey = user.id || user.nim || "guest";
    if (!this.state.userFavorites) this.state.userFavorites = {};
    if (!this.state.userFavorites[userKey]) this.state.userFavorites[userKey] = [];
    return this.state.userFavorites[userKey];
  }

  isItemFavorite(id) {
    const favs = this.getFavoriteItemIds();
    return favs.includes(id);
  }

  toggleFavorite(id) {
    if (!this.isUserLoggedIn()) return false;
    const user = this.state.currentUser;
    const userKey = user.id || user.nim || "guest";
    if (!this.state.userFavorites) this.state.userFavorites = {};
    if (!this.state.userFavorites[userKey]) this.state.userFavorites[userKey] = [];

    const favs = this.state.userFavorites[userKey];
    const idx = favs.indexOf(id);
    let isFav = false;
    if (idx > -1) {
      favs.splice(idx, 1);
      isFav = false;
    } else {
      favs.push(id);
      isFav = true;
    }
    this.save();
    return isFav;
  }

  toggleItemStatus(id) {
    const itm = this.getItem(id);
    if (itm) {
      itm.status = (itm.status === "Tersedia") ? "Tidak Tersedia" : "Tersedia";
      this.save();
    }
  }

  addItem(newItem) {
    this.state.items.unshift(newItem);
    this.save();
  }

  addRequest(req) {
    this.state.incomingRequests.unshift(req);
    this.save();
  }

  updateRequestStatus(id, newStatus) {
    const req = this.state.incomingRequests.find(r => r.id === id);
    if (req) {
      req.status = newStatus;
      this.save();
    }
  }
}

const store = new AppStore();
window.store = store;

// ============================================================================
// Navigation & Screen Controller
// ============================================================================

function switchScreen(screenId) {
  // Authentication route guard
  const protectedScreens = [
    "screen-pinjaman-saya",
    "screen-permintaan",
    "screen-kelola-barang",
    "screen-profil",
    "screen-favorit",
    "screen-pinjam-form"
  ];

  if (protectedScreens.includes(screenId)) {
    if (!store.isUserLoggedIn()) {
      showToast("Akses dibatasi: Silakan masuk dengan Akun Google terlebih dahulu.");
      openAuthModal();
      return;
    }
    if (!store.hasCompletedProfile()) {
      showToast("Lengkapi Nama Lengkap, NPM, Jurusan, dan WhatsApp Anda terlebih dahulu.");
      openCompleteProfileModal();
      return;
    }
  }

  document.querySelectorAll(".screen-view").forEach(s => s.classList.remove("active"));
  document.querySelectorAll(".nav-tab-btn, .bottom-nav-item").forEach(b => b.classList.remove("active"));

  const target = document.getElementById(screenId);
  if (target) {
    target.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Highlight matching tab if applicable (desktop header tabs & mobile bottom nav)
  document.querySelectorAll(`.nav-tab-btn[data-screen="${screenId}"], .bottom-nav-item[data-screen="${screenId}"]`).forEach(tab => {
    tab.classList.add("active");
  });

  // Refresh latest items & requests from Supabase when navigating key screens
  if (["screen-landing", "screen-katalog", "screen-kelola-barang", "screen-permintaan", "screen-pinjaman-saya"].includes(screenId)) {
    syncSupabaseData(false);
  }

  // Trigger screen-specific render
  if (screenId === "screen-katalog") renderKatalog();
  if (screenId === "screen-detail") renderDetail();
  if (screenId === "screen-pinjam-form") renderPinjamForm();
  if (screenId === "screen-permintaan") renderPermintaanTable();
  if (screenId === "screen-pinjaman-saya") renderPinjamanSaya();
  if (screenId === "screen-kelola-barang") renderKelolaBarang();
  if (screenId === "screen-profil") renderProfil();
  if (screenId === "screen-favorit") renderFavorit();
  refreshIcons();
}

// ============================================================================
// Toast Notification Utility
// ============================================================================

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast-msg";
  toast.innerHTML = `
    <i data-lucide="check-circle-2" style="width: 18px; height: 18px; color: #2563eb; flex-shrink: 0;"></i>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  refreshIcons();

  setTimeout(() => {
    toast.style.transition = "opacity 0.3s ease, transform 0.3s ease";
    toast.style.opacity = "0";
    toast.style.transform = "translateX(50px)";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

// ============================================================================
// Layar 1 & 2: Katalog Rendering
// ============================================================================

function renderKatalog() {
  const grid = document.getElementById("katalogGrid");
  if (!grid) return;

  let items = store.state.items;

  // Apply category filter
  if (store.currentCategoryFilter && store.currentCategoryFilter !== "Semua") {
    items = items.filter(i => i.category === store.currentCategoryFilter);
  }

  // Apply search query
  if (store.searchQuery.trim()) {
    const q = store.searchQuery.toLowerCase();
    items = items.filter(i => 
      i.title.toLowerCase().includes(q) || 
      i.category.toLowerCase().includes(q) ||
      i.owner.name.toLowerCase().includes(q)
    );
  }

  if (items.length === 0) {
    grid.innerHTML = `
      <div style="grid-column: 1 / -1; padding: 48px; text-align: center; color: var(--color-foggy);">
        <p style="font-size: 16px; font-weight: 500; margin-bottom: 8px;">Tidak ada barang yang cocok dengan kriteria pencarian.</p>
        <button class="btn-card-action" onclick="resetSearch()">Reset Filter</button>
      </div>
    `;
    return;
  }

  function getItemConditionLabel(item) {
    if (item && item.condition && item.condition.trim()) return item.condition.trim();
    const desc = (item && item.description) ? item.description : "";
    const match = desc.match(/^\[Kondisi:\s*([^\]]+)\]/i);
    if (match) return match[1].trim();
    const low = desc.toLowerCase();
    if (low.includes("mulus")) return "Mulus";
    if (low.includes("prima")) return "Prima";
    if (low.includes("layak")) return "Layak Pakai";
    return "Baik";
  }

  function renderCardHtml(item) {
    const isFav = store.isItemFavorite(item.id);
    const isAvailable = item.status === 'Tersedia';
    const itemCondition = getItemConditionLabel(item);
    const ownerInitial = item.owner && item.owner.name ? item.owner.name.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase() : "M";
    return `
    <div class="listing-card" onclick="openItemDetail('${item.id}')">
      <div class="listing-image-container">
        <img class="listing-image" src="${cleanImageUrl(item.image)}" alt="${(item.title || '').replace(/"/g, '&quot;')}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/400x400/f1f5f9/64748b?text=Barang'" />
        
        <div class="badge-status ${isAvailable ? 'available' : 'borrowed'}">
          ${item.status}
        </div>

        <button class="btn-wishlist ${isFav ? 'active' : ''}" 
                onclick="event.stopPropagation(); toggleWishlist('${item.id}')" 
                title="Simpan ke Wishlist">
          <i data-lucide="heart" class="wishlist-icon ${isFav ? 'icon-filled' : ''}"></i>
        </button>
      </div>

      <div class="listing-info">
        <div class="listing-header-row">
          <h4 class="listing-title" title="${item.title}">${item.title}</h4>
        </div>

        <span class="listing-condition-badge">Kondisi: ${itemCondition}</span>

        <div class="listing-owner-row">
          <span class="owner-mini-avatar">${ownerInitial}</span>
          <p class="listing-owner" title="${item.owner.name} · ${item.owner.prodi}">${item.owner.name} · ${item.owner.prodi}</p>
        </div>

        <div class="listing-footer-action">
          <span class="badge-free-loan">Gratis Pinjam</span>
          <span class="btn-card-action">Lihat Jadwal <i data-lucide="arrow-up-right"></i></span>
        </div>
      </div>
    </div>
  `;
  }

  grid.innerHTML = items.map(renderCardHtml).join("");

  const landingGrid = document.getElementById("landingPreviewGrid");
  if (landingGrid) {
    const landingItems = items.slice(0, 15);
    landingGrid.innerHTML = landingItems.map(renderCardHtml).join("");
  }
  refreshIcons();
}

function openItemDetail(id) {
  store.selectedItemId = id;
  switchScreen("screen-detail");
}

async function toggleWishlist(id) {
  if (!store.isUserLoggedIn()) {
    showToast("Silakan login dengan akun mahasiswa terlebih dahulu untuk menyimpan favorit.");
    openAuthModal("login");
    return;
  }

  const isFav = store.toggleFavorite(id);
  renderKatalog();
  renderFavorit();

  const user = store.state.currentUser;
  if (user && user.id && window.ManawiSupabase) {
    try {
      await window.ManawiSupabase.toggleFavoriteItem(id, user.id);
    } catch (e) {
      console.warn("Supabase toggle favorite notice:", e.message);
    }
  }

  showToast(isFav ? "Barang ditambahkan ke favorit" : "Barang dihapus dari favorit.");
}

function renderFavorit() {
  const grid = document.getElementById("favoritGrid");
  if (!grid) return;

  const favItems = store.state.items.filter(item => store.isItemFavorite(item.id));

  if (favItems.length === 0) {
    grid.innerHTML = `
      <div class="empty-state-card">
        <div class="empty-state-icon"><i data-lucide="heart" style="width: 32px; height: 32px; color: #94a3b8;"></i></div>
        <h3 class="empty-state-title">Belum ada barang favorit</h3>
        <p class="empty-state-desc">Tandai perlengkapan kuliah yang sering Anda butuhkan dengan mengklik ikon hati di katalog.</p>
        <button class="btn-primary-action" style="width: auto; padding: 10px 24px; margin-top: 8px;" onclick="switchScreen('screen-katalog')">Jelajahi Katalog</button>
      </div>
    `;
    return;
  }

  grid.innerHTML = favItems.map(item => {
    const cond = item.condition || "Baik";
    const ownerInitial = item.owner && item.owner.name ? item.owner.name.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase() : "M";
    return `
    <div class="listing-card" onclick="openItemDetail('${item.id}')">
      <div class="listing-image-container">
        <img class="listing-image" src="${cleanImageUrl(item.image)}" alt="${(item.title || '').replace(/"/g, '&quot;')}" loading="lazy" onerror="this.onerror=null;this.src='https://placehold.co/400x400/f1f5f9/64748b?text=Barang'" />
        
        <div class="badge-favorite">Disimpan</div>
        
        <div class="badge-status ${item.status === 'Tersedia' ? 'available' : 'borrowed'}">
          ${item.status}
        </div>

        <button class="btn-wishlist active" 
                onclick="event.stopPropagation(); toggleWishlist('${item.id}')" 
                title="Hapus dari Wishlist">
          <i data-lucide="heart" class="wishlist-icon icon-filled"></i>
        </button>
      </div>

      <div class="listing-info">
        <div class="listing-header-row">
          <h4 class="listing-title" title="${item.title}">${item.title}</h4>
        </div>

        <span class="listing-condition-badge">Kondisi: ${cond}</span>

        <div class="listing-owner-row">
          <span class="owner-mini-avatar">${ownerInitial}</span>
          <p class="listing-owner" title="${item.owner.name} · ${item.owner.prodi}">${item.owner.name} · ${item.owner.prodi}</p>
        </div>

        <div class="listing-footer-action">
          <span class="badge-free-loan">Gratis Pinjam</span>
          <span class="btn-card-action">Lihat Jadwal <i data-lucide="arrow-up-right"></i></span>
        </div>
      </div>
    </div>
  `;}).join("");
  refreshIcons();
}

function resetSearch() {
  store.currentCategoryFilter = "Semua";
  store.searchQuery = "";
  const searchInput = document.getElementById("searchBarKeyword");
  if (searchInput) searchInput.value = "";
  document.querySelectorAll(".category-pill-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.category === "Semua");
  });
  renderKatalog();
}

/**
 * Navigasi geser halus katalog tanpa notifikasi toast
 */
function scrollCatalog(direction) {
  const container = document.getElementById("landingPreviewGrid") || document.getElementById("katalogGrid");
  if (!container) return;
  const card = container.querySelector(".listing-card");
  const step = card ? (card.offsetWidth + 14) * (window.innerWidth <= 768 ? 1 : 2) : 340;
  if (direction === "left") {
    if (container.scrollLeft <= 2) {
      container.scrollTo({ left: container.scrollWidth, behavior: "smooth" });
    } else {
      container.scrollBy({ left: -step, behavior: "smooth" });
    }
  } else {
    if (container.scrollLeft + container.clientWidth >= container.scrollWidth - 2) {
      container.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      container.scrollBy({ left: step, behavior: "smooth" });
    }
  }
}

// ============================================================================
// Layar 3: Detail Barang & Interaktif Jadwal Slot Waktu
// ============================================================================

function renderDetail() {
  const item = store.getItem(store.selectedItemId) || store.state.items[0];
  const container = document.getElementById("detailViewContainer");
  if (!container) return;

  container.innerHTML = `
    <div class="detail-container">
      <div class="detail-gallery">
        <div class="detail-main-img-box">
          <img class="detail-main-img" src="${cleanImageUrl(item.image)}" alt="${(item.title || '').replace(/"/g, '&quot;')}" onerror="this.onerror=null;this.src='https://placehold.co/600x400/e2e8f0/475569?text=Barang'" />
        </div>
        <div style="display: flex; gap: 8px;">
          <div style="flex: 1; height: 70px; border-radius: 8px; overflow: hidden; background: #e2e8f0; border: 2px solid var(--color-hof);">
            <img src="${cleanImageUrl(item.image)}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.onerror=null;this.src='https://placehold.co/400x400/f1f5f9/64748b?text=Barang'" />
          </div>
          <div style="flex: 1; height: 70px; border-radius: 8px; background: var(--color-faint); border: 1px dashed var(--color-bebe); display: flex; align-items: center; justify-content: center; font-size: 11px; color: var(--color-foggy);">
            Kondisi Terverifikasi
          </div>
        </div>
      </div>

      <div class="detail-info-pane">
        <span class="detail-category-badge">${item.category}</span>
        <h2 class="detail-title">${item.title}</h2>

        <div class="detail-owner-card">
          <div class="owner-meta">
            <div class="owner-avatar-lg">${item.owner.name.split(' ').map(n=>n[0]).join('')}</div>
            <div>
              <div class="owner-name">${item.owner.name}</div>
              <div class="owner-sub">${item.owner.prodi} · NIM ${item.owner.nim}</div>
            </div>
          </div>
          <span class="listing-condition-badge" style="margin: 0;">Kondisi: ${item.condition || "Baik"}</span>
        </div>

        <div class="detail-desc-box">
          <h4 class="detail-desc-title">Deskripsi Kondisi Barang:</h4>
          <p class="detail-desc-text">${item.description}</p>
        </div>

        <div class="schedule-picker-section">
          <div class="schedule-picker-header">
            <h4>Jadwal Ketersediaan Hari Ini:</h4>
            <div class="slot-legend">
              <span class="slot-legend-item"><span class="legend-dot available"></span> Kosong</span>
              <span class="slot-legend-item"><span class="legend-dot selected"></span> Dipilih</span>
              <span class="slot-legend-item"><span class="legend-dot booked"></span> Terpakai</span>
            </div>
          </div>

          <div class="time-slots-grid" id="detailTimeSlotsGrid">
            ${item.slots.map(slot => {
              const isSelected = store.selectedTimeSlots.includes(slot.time);
              return `
                <button type="button" 
                        class="time-slot-btn ${slot.available ? (isSelected ? 'selected' : '') : 'booked'}" 
                        ${!slot.available ? 'disabled' : ''} 
                        onclick="toggleSelectSlot('${slot.time}')">
                  ${slot.time}
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <button class="btn-primary-action" id="btnAjukanPinjam" onclick="goToLoanForm()">
          ${store.isUserLoggedIn() 
            ? `Ajukan Peminjaman di Jam Ini (${store.selectedTimeSlots.length} Jam Dipilih)` 
            : `<i data-lucide="lock" style="width: 16px; height: 16px; margin-right: 6px;"></i> Login Mahasiswa untuk Meminjam Barang Ini`}
        </button>
      </div>
    </div>
  `;
  refreshIcons();
}

function toggleSelectSlot(slotTime) {
  if (store.selectedTimeSlots.includes(slotTime)) {
    store.selectedTimeSlots = store.selectedTimeSlots.filter(t => t !== slotTime);
  } else {
    store.selectedTimeSlots.push(slotTime);
  }
  renderDetail();
}

function goToLoanForm() {
  if (!store.isUserLoggedIn()) {
    showToast("Silakan masuk dengan Akun Google terlebih dahulu untuk meminjam.");
    openAuthModal();
    return;
  }
  if (!store.hasCompletedProfile()) {
    showToast("Lengkapi profil mahasiswa Anda terlebih dahulu untuk meminjam.");
    openCompleteProfileModal();
    return;
  }

  const item = store.getItem(store.selectedItemId);
  if (item && store.isItemOwnedByCurrentUser(item)) {
    alert("Perhatian: Anda tidak dapat mengajukan peminjaman untuk barang milik Anda sendiri.");
    return;
  }

  if (store.selectedTimeSlots.length === 0) {
    alert("Silakan pilih minimal satu slot waktu peminjaman.");
    return;
  }
  switchScreen("screen-pinjam-form");
}

// ============================================================================
// Layar 4: Formulir Peminjaman & Upload Foto KTM
// ============================================================================

function renderPinjamForm() {
  const item = store.getItem(store.selectedItemId) || store.state.items[0];
  const user = store.state.currentUser;

  const borrowerNameEl = document.getElementById("formBorrowerName");
  const borrowerNimEl = document.getElementById("formBorrowerNim");
  const borrowerProdiEl = document.getElementById("formBorrowerProdi");
  const formItemTitleEl = document.getElementById("formItemTitle");
  const formTimeSlotsEl = document.getElementById("formTimeSlots");

  if (borrowerNameEl) borrowerNameEl.value = user.name;
  if (borrowerNimEl) borrowerNimEl.value = user.nim;
  if (borrowerProdiEl) borrowerProdiEl.value = user.prodi;
  if (formItemTitleEl) formItemTitleEl.value = item.title;
  if (formTimeSlotsEl) formTimeSlotsEl.value = store.selectedTimeSlots.join(", ");

  const borrowerWaEl = document.getElementById("formBorrowerWa");
  if (borrowerWaEl) {
    borrowerWaEl.value = user.whatsapp || "";
  }

  // Reset or show preview if already selected
  const previewBox = document.getElementById("ktmPreviewBox");
  const previewImg = document.getElementById("ktmPreviewImg");
  const dropzonePrompt = document.getElementById("ktmDropzonePrompt");

  if (store.uploadedKtmBase64 && previewBox && previewImg) {
    previewImg.src = store.uploadedKtmBase64;
    previewBox.style.display = "block";
    if (dropzonePrompt) dropzonePrompt.style.display = "none";
  }
}

async function handleKtmFileUpload(file) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Mohon pilih file gambar (JPG, PNG, atau WebP).");
    return;
  }

  store.uploadedKtmFile = file;

  try {
    const compressedDataUrl = await fileToCompressedDataUrl(file, 800, 0.75);
    store.uploadedKtmBase64 = compressedDataUrl;
    const previewBox = document.getElementById("ktmPreviewBox");
    const previewImg = document.getElementById("ktmPreviewImg");
    const dropzonePrompt = document.getElementById("ktmDropzonePrompt");

    if (previewBox && previewImg) {
      previewImg.src = compressedDataUrl;
      previewBox.style.display = "block";
      if (dropzonePrompt) dropzonePrompt.style.display = "none";
    }
    showToast("Foto KTM berhasil dimuat & dikompresi.");
  } catch (err) {
    console.warn("Gagal kompresi KTM, fallback ke FileReader:", err);
    const reader = new FileReader();
    reader.onload = function(e) {
      store.uploadedKtmBase64 = e.target.result;
      const previewBox = document.getElementById("ktmPreviewBox");
      const previewImg = document.getElementById("ktmPreviewImg");
      const dropzonePrompt = document.getElementById("ktmDropzonePrompt");

      if (previewBox && previewImg) {
        previewImg.src = e.target.result;
        previewBox.style.display = "block";
        if (dropzonePrompt) dropzonePrompt.style.display = "none";
      }
      showToast("Foto KTM berhasil dimuat.");
    };
    reader.readAsDataURL(file);
  }
  refreshIcons();
}

function removeUploadedKtm() {
  store.uploadedKtmBase64 = null;
  store.uploadedKtmFile = null;
  const previewBox = document.getElementById("ktmPreviewBox");
  const dropzonePrompt = document.getElementById("ktmDropzonePrompt");
  const fileInput = document.getElementById("ktmFileInput");

  if (previewBox) previewBox.style.display = "none";
  if (dropzonePrompt) dropzonePrompt.style.display = "block";
  if (fileInput) fileInput.value = "";
  refreshIcons();
}

async function submitLoanApplication(e) {
  e.preventDefault();

  if (!store.isUserLoggedIn()) {
    showToast("Silakan masuk dengan Akun Google terlebih dahulu untuk meminjam.");
    openAuthModal();
    return;
  }

  if (!store.hasCompletedProfile()) {
    showToast("Lengkapi Nama Lengkap, NPM, Jurusan, dan WhatsApp Anda terlebih dahulu.");
    openCompleteProfileModal();
    return;
  }

  const item = store.getItem(store.selectedItemId) || store.state.items[0];
  const user = store.state.currentUser;

  if (item && store.isItemOwnedByCurrentUser(item)) {
    alert("Perhatian: Anda tidak dapat mengajukan peminjaman untuk barang milik Anda sendiri.");
    return;
  }

  const codLocation = document.getElementById("formCodLocation").value;
  const borrowerWa = document.getElementById("formBorrowerWa") ? document.getElementById("formBorrowerWa").value.trim() : "";

  if (!borrowerWa) {
    alert("Silakan masukkan nomor WhatsApp aktif Anda untuk koordinasi serah terima COD.");
    return;
  }

  // Wajib upload foto KTM sebelum meminjam barang
  const ktmInput = document.getElementById("ktmFileInput");
  const fileToUpload = (ktmInput && ktmInput.files && ktmInput.files[0]) || store.uploadedKtmFile;
  const hasUploadedKtm = Boolean(
    fileToUpload ||
    (store.uploadedKtmBase64 && typeof store.uploadedKtmBase64 === "string" && !store.uploadedKtmBase64.startsWith("data:image/svg+xml"))
  );

  if (!hasUploadedKtm) {
    showToast("Wajib mengunggah foto KTM mahasiswa sebelum mengajukan pinjaman!");
    alert("Verifikasi Jaminan Wajib: Silakan unggah foto KTM Anda terlebih dahulu sebelum meminjam barang.");
    const ktmDropzone = document.getElementById("ktmDropzone");
    if (ktmDropzone) {
      ktmDropzone.scrollIntoView({ behavior: "smooth", block: "center" });
      ktmDropzone.classList.add("dropzone-error");
      setTimeout(() => ktmDropzone.classList.remove("dropzone-error"), 2200);
    }
    return;
  }

  // Update borrower's WhatsApp contact in current session
  user.whatsapp = borrowerWa;
  store.save();

  let ktmFinalPhoto = store.uploadedKtmBase64 || "";

  // Try uploading KTM to Supabase Storage 'ktm-verification' with permanent Base64 fallback
  if (fileToUpload) {
    if (window.ManawiSupabase) {
      try {
        showToast("Mengunggah foto KTM ke Supabase Storage...");
        const uploadedKtm = await window.ManawiSupabase.sbUploadKtmPhoto(fileToUpload, user.id);
        if (uploadedKtm) {
          ktmFinalPhoto = uploadedKtm;
          showToast("Foto KTM berhasil diverifikasi & diunggah!");
        }
      } catch (ktmErr) {
        console.warn("KTM upload notice:", ktmErr);
        if (!ktmFinalPhoto) {
          try {
            ktmFinalPhoto = await fileToCompressedDataUrl(fileToUpload, 800, 0.75);
          } catch (err) {}
        }
      }
    } else if (!ktmFinalPhoto) {
      try {
        ktmFinalPhoto = await fileToCompressedDataUrl(fileToUpload, 800, 0.75);
      } catch (err) {}
    }
  }

  if (!ktmFinalPhoto || ktmFinalPhoto.startsWith("data:image/svg+xml")) {
    alert("Gagal memproses foto KTM. Mohon pilih ulang file foto KTM (JPG, PNG, atau WebP).");
    return;
  }

  const ownerContact = item.owner ? (item.owner.whatsapp || item.owner.kontak_pemilik || "081234567000") : "081234567000";

  const newRequest = {
    id: "req-" + Date.now(),
    borrower: {
      id: user.id || null,
      name: user.name,
      nim: user.nim,
      prodi: user.prodi,
      rating: user.rating || 5.0,
      onTimeRate: user.onTimeRate || "100%"
    },
    borrower_whatsapp: borrowerWa,
    borrowerWa: borrowerWa,
    kontak_peminjam: borrowerWa,
    owner_whatsapp: ownerContact,
    ownerWa: ownerContact,
    kontak_pemilik: ownerContact,
    itemTitle: item.title,
    itemId: item.id,
    ownerId: item.owner ? (item.owner.id || item.owner_id || null) : item.owner_id,
    ownerNim: item.owner ? item.owner.nim : null,
    ownerName: item.owner ? item.owner.name : "Pemilik",
    timeDuration: store.selectedTimeSlots.join(", "),
    codLocation: codLocation,
    ktmPhoto: ktmFinalPhoto,
    ktm_url: ktmFinalPhoto,
    ktm_image: ktmFinalPhoto,
    foto_ktm_url: ktmFinalPhoto,
    status: "Menunggu",
    remainingSeconds: 3540 // 59 menit
  };

  // Try inserting request into Supabase borrow_requests
  if (window.ManawiSupabase && user.id && item.id && item.id.includes("-") && item.id.length > 20) {
    try {
      const today = new Date().toISOString().split('T')[0];
      const timeSlots = store.selectedTimeSlots[0] ? store.selectedTimeSlots[0].split(' - ') : ['09:00', '10:00'];
      await window.ManawiSupabase.sbCreateBorrowRequest({
        item_id: item.id,
        borrower_id: user.id,
        tanggal_pinjam: today,
        jam_mulai: timeSlots[0] + ':00',
        jam_selesai: timeSlots[1] + ':00',
        lokasi_cod: codLocation,
        foto_ktm_url: ktmFinalPhoto,
        status_pinjam: 'Menunggu',
        kontak_peminjam: borrowerWa
      });
      showToast("Peminjaman tersimpan di database Supabase!");
    } catch (reqDbErr) {
      console.warn("Supabase borrow_requests insert notice:", reqDbErr.message);
    }
  }

  store.addRequest(newRequest);
  removeUploadedKtm();
  showToast("Pengajuan peminjaman berhasil dikirim ke pemilik barang!");

  // Redirect to catalog
  setTimeout(() => {
    switchScreen("screen-katalog");
  }, 1000);
}

// ============================================================================
// Layar 5: Permintaan Masuk (Sisi Pemilik Barang)
// ============================================================================

function renderPermintaanTable() {
  const tbody = document.getElementById("permintaanTableBody");
  if (!tbody) return;

  if (!store.isUserLoggedIn()) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" style="text-align: center; padding: 48px; color: var(--color-foggy);">
          Silakan login dengan akun mahasiswa untuk melihat permintaan pinjam masuk.
        </td>
      </tr>
    `;
    return;
  }

  // Filter requests that are specifically for items OWNED by the current user
  const reqs = store.state.incomingRequests.filter(req => store.isRequestForCurrentUser(req));

  if (reqs.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; padding: 48px; color: var(--color-foggy);">
          <div class="empty-state-icon" style="margin-bottom: 8px;"><i data-lucide="inbox" style="width: 32px; height: 32px; color: #94a3b8;"></i></div>
          <p style="font-weight: 500; color: var(--color-hof); margin-bottom: 4px;">Belum ada permintaan pinjam masuk</p>
          <p style="font-size: 13px;">Permintaan dari mahasiswa lain untuk meminjam barang inventaris Anda akan muncul di sini.</p>
        </td>
      </tr>
    `;
    refreshIcons();
    return;
  }

  const user = store.state.currentUser;

  tbody.innerHTML = reqs.map(req => {
    const isApprovedOrActive = req.status === 'Disetujui' || req.status === 'Sedang Dipinjam';
    const borrowerWa = req.borrowerWa || req.kontak_peminjam;
    const waMsg = `Halo ${req.borrower.name}, saya ${user.name} (Pemilik ${req.itemTitle}). Pengajuan peminjaman Anda di Manawi telah saya setujui. Mari koordinasi serah terima / COD di ${req.codLocation}. Terima kasih!`;
    const waLink = formatWhatsAppLink(borrowerWa, waMsg);

    return `
    <tr>
      <td data-label="Identitas Peminjam">
        <div class="table-user-cell">
          <span class="table-user-name">${req.borrower.name}</span>
          <span class="table-user-sub">${req.borrower.nim} · ${req.borrower.prodi}</span>
          ${borrowerWa ? `
            <span class="table-user-wa"><i data-lucide="message-circle" style="width: 13px; height: 13px;"></i> ${borrowerWa}</span>
          ` : ''}
        </div>
      </td>
      <td data-label="Detail Pinjaman">
        <div class="table-item-cell">
          <span class="table-item-title">${req.itemTitle}</span>
          <span class="table-item-meta">${req.timeDuration}</span>
          <span class="table-item-meta"><i data-lucide="map-pin" style="width: 12px; height: 12px;"></i> ${req.codLocation}</span>
        </div>
      </td>
      <td data-label="Verifikasi Jaminan">
        <div class="table-verification-cell">
          <button class="btn-view-ktm" onclick="openKtmModal('${req.id}')">
            <i data-lucide="id-card" style="width: 14px; height: 14px;"></i>
            Lihat Foto KTM
          </button>
        </div>
      </td>
      <td data-label="Aksi Persetujuan">
        ${req.status === 'Menunggu' ? `
          <div class="table-action-cell">
            <button class="btn-primary-action btn-approve" onclick="handleApproveRequest('${req.id}')" style="width: auto; flex: 1;">Setujui</button>
            <button class="btn-card-action btn-reject" onclick="handleRejectRequest('${req.id}')" style="width: auto; flex: 1;">Tolak</button>
          </div>
        ` : isApprovedOrActive ? `
          <div class="table-action-cell" style="display: flex; flex-direction: column; gap: 6px; align-items: flex-start; width: 100%;">
            <span style="font-weight: 700; font-size: 13px; color: var(--color-success); display: inline-flex; align-items: center; gap: 4px;">
              <i data-lucide="check-circle-2" style="width: 14px; height: 14px;"></i> ${req.status}
            </span>
            ${borrowerWa ? `
              <div style="font-size: 11.5px; font-weight: 700; color: #166534; line-height: 1.2; display: inline-flex; align-items: center; gap: 4px;">
                <i data-lucide="message-circle" style="width: 12px; height: 12px;"></i> WA: ${borrowerWa}
              </div>
              <a href="${waLink}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp-simple" title="Hubungi peminjam via WhatsApp" style="width: 100%; justify-content: center;">
                <i data-lucide="message-circle" style="width: 14px; height: 14px;"></i>
                Chat Peminjam (WhatsApp)
              </a>
            ` : ''}
          </div>
        ` : `
          <span style="font-weight: 600; font-size: 13px; color: ${req.status === 'Selesai' ? 'var(--color-hof)' : '#c51d24'};">
            ${req.status}
          </span>
        `}
      </td>
    </tr>
  `;}).join("");
  refreshIcons();
}

function openKtmModal(reqId) {
  const req = store.state.incomingRequests.find(r => r.id === reqId);
  if (!req) return;

  const modalImg = document.getElementById("ktmModalImage");
  const modalBorrowerInfo = document.getElementById("ktmModalBorrowerInfo");
  const ktmSrc = req.ktm_url || req.ktm_image || req.ktmPhoto || req.foto_ktm_url || SVG_ICONS.ktmDefault;

  if (modalImg) {
    modalImg.src = ktmSrc;
    modalImg.style.width = "100%";
    modalImg.style.maxHeight = "360px";
    modalImg.style.objectFit = "contain";
    modalImg.style.borderRadius = "10px";
    modalImg.style.display = "block";
    modalImg.style.margin = "0 auto";
    modalImg.onerror = function() {
      this.onerror = null;
      this.src = SVG_ICONS.ktmDefault;
    };
  }
  if (modalBorrowerInfo) {
    modalBorrowerInfo.textContent = `${req.borrower.name} (${req.borrower.nim}) — ${req.borrower.prodi}`;
  }

  const modal = document.getElementById("modalKtmViewer");
  if (modal) modal.classList.add("active");
  refreshIcons();
}

async function handleApproveRequest(reqId) {
  store.updateRequestStatus(reqId, "Disetujui");
  renderPermintaanTable();
  showToast("Permintaan pinjaman disetujui! Status pinjaman telah diperbarui.");

  if (window.ManawiSupabase && reqId.length > 20) {
    try {
      await window.ManawiSupabase.sbUpdateRequestStatus(reqId, "Disetujui");
    } catch (e) {
      console.warn("Supabase update request notice:", e);
    }
  }
}

async function handleRejectRequest(reqId) {
  store.updateRequestStatus(reqId, "Ditolak");
  renderPermintaanTable();
  showToast("Permintaan pinjaman ditolak.");

  if (window.ManawiSupabase && reqId.length > 20) {
    try {
      await window.ManawiSupabase.sbUpdateRequestStatus(reqId, "Ditolak");
    } catch (e) {
      console.warn("Supabase update request notice:", e);
    }
  }
}

// ============================================================================
// Layar 6: Pinjaman Saya & Hitung Mundur (Real-time Countdown Timer)
// ============================================================================

let countdownInterval = null;

function renderPinjamanSaya() {
  const container = document.getElementById("screen-pinjaman-saya");
  if (!container) return;

  const user = store.state.currentUser;
  const banner = document.getElementById("loanReminderBanner");
  const loanDetailCard = container.querySelector(".loan-card-detail");
  const emptyCard = document.getElementById("emptyLoansCard");

  if (!store.isUserLoggedIn()) {
    if (banner) banner.style.display = "none";
    if (loanDetailCard) loanDetailCard.style.display = "none";
    if (emptyCard) {
      emptyCard.style.display = "flex";
      emptyCard.querySelector(".empty-state-title").textContent = "Silakan Login Terlebih Dahulu";
      emptyCard.querySelector(".empty-state-desc").textContent = "Anda perlu masuk dengan akun mahasiswa untuk melihat status pinjaman aktif Anda.";
    }
    return;
  }

  // Find loans where current user is the borrower and status is Disetujui or Sedang Dipinjam
  const myActiveLoans = store.getCurrentUserLoans();

  if (myActiveLoans.length === 0) {
    if (banner) banner.style.display = "none";
    if (loanDetailCard) loanDetailCard.style.display = "none";
    if (emptyCard) {
      emptyCard.style.display = "flex";
      emptyCard.querySelector(".empty-state-title").textContent = "Tidak Ada Pinjaman Aktif";
      emptyCard.querySelector(".empty-state-desc").textContent = "Anda belum memiliki barang yang sedang dipinjam saat ini. Temukan perlengkapan kuliah di katalog untuk mulai meminjam.";
    }
    return;
  }

  if (emptyCard) emptyCard.style.display = "none";
  if (loanDetailCard) loanDetailCard.style.display = "block";

  const loan = myActiveLoans[0];
  const timerEl = document.getElementById("loanCountdownTimer");
  const itemNameEl = document.getElementById("loanItemName");
  const locationEl = document.getElementById("loanReturnLocation");
  const ownerEl = document.getElementById("loanOwnerName");
  const itemImageEl = document.getElementById("loanItemImage");
  const trackFill = document.getElementById("stepperTrackFill");

  // Resolve item image from items array using itemId
  const itemObj = store.state.items.find(i => i.id === loan.itemId);
  const itemImgSrc = itemObj ? cleanImageUrl(itemObj.image) : 'https://placehold.co/400x400/f1f5f9/64748b?text=Barang';
  if (itemImageEl) itemImageEl.src = itemImgSrc;

  if (itemNameEl) itemNameEl.textContent = loan.itemTitle;
  if (locationEl) locationEl.textContent = loan.codLocation || "Lobby Perpustakaan Pusat";
  if (ownerEl) ownerEl.textContent = `${loan.ownerName || 'Pemilik Barang'}`;

  // Tampilkan tombol WhatsApp jika pinjaman aktif/disetujui (hanya tombol, tanpa kotak abu-abu)
  const isApprovedOrActive = loan.status === 'Disetujui' || loan.status === 'Sedang Dipinjam';
  const waBtn = document.getElementById("loanOwnerWaBtn");

  if (isApprovedOrActive) {
    if (waBtn) {
      waBtn.style.display = "inline-flex";
      const ownerWa = loan.owner_whatsapp || loan.ownerWa || loan.kontak_pemilik || (loan.owner && loan.owner.whatsapp) || "081234567002";
      const waMsg = `Halo ${loan.ownerName || 'Pemilik Barang'}, saya peminjam (${user.name} - ${user.nim}). Peminjaman '${loan.itemTitle}' untuk jadwal ${loan.timeDuration} telah disetujui di Manawi. Saya ingin koordinasi serah terima / COD di ${loan.codLocation || 'Kampus'}. Terima kasih!`;
      waBtn.href = formatWhatsAppLink(ownerWa, waMsg);
    }
  } else {
    if (waBtn) waBtn.style.display = "none";
  }

  // Stepper
  const step = loan.status === 'Disetujui' ? 1 : 2;
  const step1 = document.getElementById("stepCircle1");
  const step2 = document.getElementById("stepCircle2");
  const step3 = document.getElementById("stepCircle3");

  if (step === 1) {
    if (step1) step1.className = "stepper-step completed";
    if (step2) step2.className = "stepper-step";
    if (step3) step3.className = "stepper-step";
    if (trackFill) trackFill.style.width = "0%";
  } else if (step === 2) {
    if (step1) step1.className = "stepper-step completed";
    if (step2) step2.className = "stepper-step active";
    if (step3) step3.className = "stepper-step";
    if (trackFill) trackFill.style.width = "50%";
  }

  if (countdownInterval) clearInterval(countdownInterval);

  if (!loan.remainingSeconds) loan.remainingSeconds = 3540; // 59 menit

  function tick() {
    if (loan.remainingSeconds > 0) {
      loan.remainingSeconds -= 1;
    }

    const hours = Math.floor(loan.remainingSeconds / 3600);
    const minutes = Math.floor((loan.remainingSeconds % 3600) / 60);
    const seconds = loan.remainingSeconds % 60;

    const formatted = 
      String(hours).padStart(2, "0") + ":" +
      String(minutes).padStart(2, "0") + ":" +
      String(seconds).padStart(2, "0");

    if (timerEl) timerEl.textContent = formatted;

    if (banner) {
      if (loan.remainingSeconds <= 3600 && loan.remainingSeconds > 0) {
        banner.style.display = "flex";
        const reminderText = document.getElementById("loanReminderText");
        if (reminderText) {
          reminderText.textContent = `PENGINGAT OTOMATIS: Waktu pinjam ${loan.itemTitle} tersisa ${minutes} menit lagi. Harap segera bersiap untuk mengembalikan kepada pemilik di ${loan.codLocation}!`;
        }
      } else {
        banner.style.display = "none";
      }
    }
  }

  tick();
  countdownInterval = setInterval(tick, 1000);
}

function completeActiveLoan() {
  const myActiveLoans = store.getCurrentUserLoans();
  if (myActiveLoans.length > 0) {
    const loan = myActiveLoans[0];
    loan.status = "Selesai";
    loan.remainingSeconds = 0;
    store.save();
  }

  const waBtn = document.getElementById("loanOwnerWaBtn");
  if (waBtn) waBtn.style.display = "none";

  renderPinjamanSaya();
  showToast("Peminjaman selesai! Terima kasih telah mengembalikan tepat waktu.");
}

// ============================================================================
// Layar 7: Kelola Inventaris Barang (Tanpa Kartu Profil)
// ============================================================================

function renderKelolaBarang() {
  const myItems = store.isUserLoggedIn()
    ? store.state.items.filter(i => store.isItemOwnedByCurrentUser(i))
    : [];

  const tbody = document.getElementById("myInventoryTableBody");
  if (!tbody) return;

  if (myItems.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="4" style="text-align: center; padding: 40px 20px; color: var(--color-foggy);">
          <div class="empty-state-icon" style="margin-bottom: 8px;"><i data-lucide="package" style="width: 32px; height: 32px; color: #94a3b8;"></i></div>
          <p style="font-weight: 500; color: var(--color-hof); margin-bottom: 4px;">Belum ada barang di inventaris Anda</p>
          <p style="font-size: 13px;">Klik tombol <strong>+ Tambah Barang Baru</strong> di atas untuk mulai menyewakan perlengkapan kuliah.</p>
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = myItems.map(item => {
    const safeImg = cleanImageUrl(item.image);
    const safeTitle = (item.title || "Barang").replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    const escapedItemName = (item.title || "Barang").replace(/'/g, "\\'");
    const isAvailable = item.status === 'Tersedia';

    return `
    <tr>
      <td data-label="Barang Inventaris">
        <div class="inventory-item-cell">
          <img src='${safeImg}' alt='${safeTitle}' class="inventory-item-thumb" onerror="this.onerror=null;this.src='https://placehold.co/400x400/f1f5f9/64748b?text=Barang'" style="width: 52px; height: 52px; min-width: 52px; border-radius: 8px; object-fit: cover; background: #e2e8f0;" />
          <div class="inventory-item-info">
            <div class="inventory-item-title">${safeTitle}</div>
            <div class="inventory-item-condition">
              <strong style="color: #0f172a; font-weight: 800;">Kondisi Prima</strong> • <strong class="status-available" style="color: ${isAvailable ? '#15803d' : '#dc2626'}; font-weight: 800;">${isAvailable ? 'Siap Dipinjam' : 'Sedang Dipinjam'}</strong>
            </div>
          </div>
        </div>
      </td>
      <td data-label="Kategori" style="font-size: 13.5px; font-weight: 500; color: #475569;">${item.category}</td>
      <td data-label="Status Saat Ini">
        <div class="inventory-status-cell">
          <span class="badge-status ${isAvailable ? 'available' : 'borrowed'}" style="position: static;">${item.status}</span>
        </div>
      </td>
      <td data-label="Ketersediaan & Aksi">
        <div class="inventory-action-row">
          <label class="toggle-switch" title="Ubah Ketersediaan">
            <input type="checkbox" ${isAvailable ? 'checked' : ''} onchange="handleToggleStatus('${item.id}')" />
            <span class="slider-round"></span>
          </label>
          <button type="button" class="btn-delete-item inventory-delete-btn" onclick="deleteInventoryItem('${item.id}', '${escapedItemName}')" title="Hapus Barang dari Inventaris">
            <i data-lucide="trash-2" style="width: 14px; height: 14px;"></i>
            <span>Hapus</span>
          </button>
        </div>
      </td>
    </tr>
  `;
  }).join("");
}

/**
 * Hapus Barang dari Inventaris & Supabase Database
 */
async function deleteInventoryItem(itemId, itemName) {
  const confirmMsg = `Apakah Anda yakin ingin menghapus barang '${itemName}' dari inventaris?`;
  if (!confirm(confirmMsg)) return;

  // 1. Hapus dari Supabase Database (jika terhubung)
  try {
    if (window.ManawiSupabase && typeof window.ManawiSupabase.sbDeleteItem === "function") {
      await window.ManawiSupabase.sbDeleteItem(itemId);
    } else if (window.sbClient) {
      await window.sbClient.from('items').delete().eq('id', itemId);
    }
  } catch (err) {
    console.warn("Supabase delete notice:", err);
  }

  // 2. Hapus dari State Lokal / Array Barang & tandai agar tidak dimunculkan kembali
  store.state.deletedItemIds = store.state.deletedItemIds || [];
  if (!store.state.deletedItemIds.includes(itemId)) {
    store.state.deletedItemIds.push(itemId);
  }
  store.state.items = store.state.items.filter(item => item.id !== itemId);
  store.save();

  // 3. Render Ulang Seluruh Tampilan Terkait
  renderKelolaBarang();
  renderKatalog();
  renderProfil();
  renderFavorit();

  // 4. Notifikasi Toast Sukses
  showToast(`Barang '${itemName}' berhasil dihapus dari inventaris.`);
}

// ============================================================================
// Layar 8: Profil Saya (Tampilan Terpisah Identitas & Reputasi)
// ============================================================================

function renderProfil() {
  const user = store.state.currentUser;
  const myItems = store.isUserLoggedIn()
    ? store.state.items.filter(i => store.isItemOwnedByCurrentUser(i))
    : [];

  const heroAvatar = document.getElementById("profileHeroAvatar");
  const heroName = document.getElementById("profileHeroName");
  const heroSub = document.getElementById("profileHeroSub");
  const heroEmail = document.getElementById("profileHeroEmail");
  const metricOnTime = document.getElementById("profileMetricOnTime");
  const metricCount = document.getElementById("profileMetricItemsCount");

  if (heroAvatar) heroAvatar.textContent = user.avatar || "M";
  if (heroName) heroName.textContent = user.name;
  if (heroSub) heroSub.textContent = `${user.prodi} · NIM ${user.nim}`;
  if (heroEmail) heroEmail.textContent = user.email || `${user.nim}@student.manawi.ac.id`;
  if (metricOnTime) metricOnTime.textContent = user.onTimeRate || "100%";
  if (metricCount) metricCount.textContent = myItems.length;

  // Sync latest profile if connected to Supabase
  if (user && user.id && window.ManawiSupabase) {
    window.ManawiSupabase.fetchUserProfile(user.id).then(profile => {
      if (profile) {
        if (metricOnTime) metricOnTime.textContent = `${profile.persentase_tepat_waktu || 100}%`;
      }
    }).catch(e => console.warn("Supabase fetchUserProfile notice:", e));
  }
  refreshIcons();
}

function openEditProfileModal() {
  const user = store.state.currentUser;
  const nameInput = document.getElementById("editProfileName");
  const nimInput = document.getElementById("editProfileNim");
  const prodiInput = document.getElementById("editProfileProdi");
  const waInput = document.getElementById("editProfileWa");

  if (nameInput) nameInput.value = user.name;
  if (nimInput) nimInput.value = user.nim;
  if (prodiInput) prodiInput.value = user.prodi;
  if (waInput) waInput.value = user.whatsapp || "";

  const modal = document.getElementById("modalEditProfile");
  if (modal) modal.classList.add("active");
  refreshIcons();
}

async function handleSaveProfile(e) {
  e.preventDefault();
  const name = document.getElementById("editProfileName").value.trim();
  const nim = document.getElementById("editProfileNim").value.trim();
  const prodi = document.getElementById("editProfileProdi").value.trim();
  const wa = document.getElementById("editProfileWa") ? document.getElementById("editProfileWa").value.trim() : "";

  if (!name || !nim || !prodi) {
    alert("Nama Lengkap, NPM/NIM, dan Jurusan/Program Studi wajib diisi.");
    return;
  }

  store.state.currentUser.name = name;
  store.state.currentUser.nim = nim;
  store.state.currentUser.prodi = prodi;
  if (wa) store.state.currentUser.whatsapp = wa;
  store.state.currentUser.isProfileComplete = Boolean(name && nim && prodi && store.state.currentUser.whatsapp);
  store.state.currentUser.avatar = name.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase();
  store.save();

  const user = store.state.currentUser;
  if (user.id && window.ManawiSupabase) {
    try {
      showToast("Menyimpan perubahan profil ke Supabase...");
      await window.ManawiSupabase.updateUserProfile(user.id, {
        nama_lengkap: name,
        nim: nim,
        program_studi: prodi,
        no_whatsapp: wa
      });
      showToast("Profil berhasil diperbarui di Supabase!");
    } catch (err) {
      console.warn("Supabase profile update notice:", err);
    }
  }

  const modal = document.getElementById("modalEditProfile");
  if (modal) modal.classList.remove("active");

  renderProfil();
  renderKelolaBarang();
  updateUserHeaderState();
  showToast("Profil mahasiswa berhasil diperbarui.");
}

async function handleToggleStatus(itemId) {
  store.toggleItemStatus(itemId);
  renderKelolaBarang();
  showToast("Status ketersediaan barang berhasil diperbarui.");

  if (window.ManawiSupabase && itemId.length > 20) {
    const itm = store.getItem(itemId);
    if (itm) {
      await window.ManawiSupabase.sbToggleItemAvailability(itemId, itm.status === "Tersedia");
    }
  }
}

// Add Item Photo File Picker & Drag-Drop Handling
async function handleNewItemPhotoUpload(file) {
  if (!file) return;
  if (!file.type.startsWith("image/")) {
    alert("Mohon unggah file format gambar.");
    return;
  }

  store.uploadedItemPhotoFile = file;

  try {
    const compressed = await fileToCompressedDataUrl(file, 800, 0.75);
    store.uploadedItemPhotoBase64 = compressed;
    const previewBox = document.getElementById("newItemPhotoPreviewBox");
    const previewImg = document.getElementById("newItemPhotoPreviewImg");
    const dropzonePrompt = document.getElementById("newItemDropzonePrompt");

    if (previewBox && previewImg) {
      previewImg.src = compressed;
      previewBox.style.display = "block";
      if (dropzonePrompt) dropzonePrompt.style.display = "none";
    }
  } catch (err) {
    console.warn("Gagal kompresi foto barang, fallback ke FileReader:", err);
    const reader = new FileReader();
    reader.onload = function(e) {
      store.uploadedItemPhotoBase64 = e.target.result;
      const previewBox = document.getElementById("newItemPhotoPreviewBox");
      const previewImg = document.getElementById("newItemPhotoPreviewImg");
      const dropzonePrompt = document.getElementById("newItemDropzonePrompt");

      if (previewBox && previewImg) {
        previewImg.src = e.target.result;
        previewBox.style.display = "block";
        if (dropzonePrompt) dropzonePrompt.style.display = "none";
      }
    };
    reader.readAsDataURL(file);
  }
  refreshIcons();
}

function removeNewItemPhoto() {
  store.uploadedItemPhotoBase64 = null;
  store.uploadedItemPhotoFile = null;
  const previewBox = document.getElementById("newItemPhotoPreviewBox");
  const dropzonePrompt = document.getElementById("newItemDropzonePrompt");
  const fileInput = document.getElementById("newItemPhotoFileInput");

  if (previewBox) previewBox.style.display = "none";
  if (dropzonePrompt) dropzonePrompt.style.display = "block";
  if (fileInput) fileInput.value = "";
  refreshIcons();
}

function openTambahBarangModal() {
  if (!store.isUserLoggedIn()) {
    showToast("Silakan masuk dengan Akun Google terlebih dahulu untuk menambahkan barang.");
    openAuthModal();
    return;
  }
  if (!store.hasCompletedProfile()) {
    showToast("Lengkapi Nama Lengkap, NPM, Jurusan, dan WhatsApp Anda terlebih dahulu.");
    openCompleteProfileModal();
    return;
  }
  const modal = document.getElementById("modalTambahBarang");
  if (!modal) return;
  const user = store.state.currentUser;
  const waInput = document.getElementById("newItemOwnerWa");
  if (waInput && user && user.whatsapp) {
    waInput.value = user.whatsapp;
  }
  modal.classList.add("active");
  refreshIcons();
}

async function submitNewItem(e) {
  e.preventDefault();

  if (!store.isUserLoggedIn()) {
    showToast("Silakan masuk dengan Akun Google terlebih dahulu untuk menambahkan barang.");
    openAuthModal();
    return;
  }
  if (!store.hasCompletedProfile()) {
    showToast("Lengkapi profil mahasiswa Anda terlebih dahulu.");
    openCompleteProfileModal();
    return;
  }

  const title = document.getElementById("newItemTitle").value.trim();
  const category = document.getElementById("newItemCategory").value;
  const condition = document.getElementById("newItemCondition") ? document.getElementById("newItemCondition").value : "Baik";
  const description = document.getElementById("newItemDesc").value.trim();
  const ownerWa = document.getElementById("newItemOwnerWa") ? document.getElementById("newItemOwnerWa").value.trim() : "";
  const user = store.state.currentUser;

  if (!title) {
    alert("Mohon isi nama barang.");
    return;
  }

  if (!ownerWa) {
    alert("Mohon masukkan nomor WhatsApp pemilik barang.");
    return;
  }

  // Update owner WhatsApp in current session & profile
  user.whatsapp = ownerWa;
  store.save();

  const fallbackImages = [SVG_ICONS.calculator, SVG_ICONS.projector, SVG_ICONS.hdmi, SVG_ICONS.mic];
  let finalImage = store.uploadedItemPhotoBase64 || fallbackImages[Math.floor(Math.random() * fallbackImages.length)];

  // Try uploading file directly to Supabase Storage 'item-images' with permanent fallback
  const fileInput = document.getElementById("newItemPhotoFileInput");
  const fileToUpload = (fileInput && fileInput.files && fileInput.files[0]) || store.uploadedItemPhotoFile;

  if (fileToUpload) {
    if (window.ManawiSupabase) {
      try {
        showToast("Mengunggah foto barang ke Supabase Storage...");
        const uploadedUrl = await window.ManawiSupabase.sbUploadItemPhoto(fileToUpload, user.id);
        if (uploadedUrl) {
          finalImage = uploadedUrl;
        }
      } catch (upErr) {
        console.warn("Upload to Supabase Storage skipped:", upErr);
        if (!store.uploadedItemPhotoBase64) {
          try {
            finalImage = await fileToCompressedDataUrl(fileToUpload, 800, 0.75);
          } catch (err) {}
        }
      }
    } else if (!store.uploadedItemPhotoBase64) {
      try {
        finalImage = await fileToCompressedDataUrl(fileToUpload, 800, 0.75);
      } catch (err) {}
    }
  }

  const newItem = {
    id: "item-" + Date.now(),
    title: title,
    category: category,
    condition: condition,
    status: "Tersedia",
    isFavorite: false,
    owner_id: user.id,
    owner_whatsapp: ownerWa,
    contact_whatsapp: ownerWa,
    owner: {
      id: user.id,
      name: user.name,
      nim: user.nim,
      prodi: user.prodi,
      whatsapp: ownerWa
    },
    image: finalImage,
    description: description || "Barang dalam kondisi baik dan siap digunakan untuk keperluan perkuliahan.",
    locationDefault: "Gedung Kuliah Bersama (GKB)",
    slots: [
      { time: "08:00 - 09:00", available: true },
      { time: "09:00 - 10:00", available: true },
      { time: "10:00 - 11:00", available: true },
      { time: "11:00 - 12:00", available: true },
      { time: "13:00 - 14:00", available: true },
      { time: "14:00 - 15:00", available: true },
      { time: "15:00 - 16:00", available: true },
      { time: "16:00 - 17:00", available: true }
    ]
  };

  // Save to Supabase so all other users immediately see this item
  if (window.ManawiSupabase && user.id) {
    try {
      // Ensure profiles row exists & latest WhatsApp is saved before inserting item (FK safety)
      await window.ManawiSupabase.updateUserProfile(user.id, {
        nama_lengkap: user.name,
        nim: user.nim,
        program_studi: user.prodi,
        no_whatsapp: ownerWa
      });

      const descWithCondition = `[Kondisi: ${condition}] ${description || "Barang dalam kondisi baik dan siap digunakan untuk keperluan perkuliahan."}`;
      const savedSbItem = await window.ManawiSupabase.sbInsertItem({
        nama_barang: title,
        kategori: category,
        deskripsi_kondisi: descWithCondition,
        foto_barang_url: finalImage,
        lokasi_default: "Gedung Kuliah Bersama (GKB)"
      }, user.id);

      if (savedSbItem && savedSbItem.id) {
        newItem.id = savedSbItem.id;
      }
    } catch (dbErr) {
      console.error("Supabase insert item error:", dbErr);
      alert(`Gagal menyimpan barang ke server agar tampil di pengguna lain: ${dbErr.message || "Terjadi kesalahan koneksi Supabase."}`);
      return;
    }
  }

  store.addItem(newItem);

  // Close modal and reset form
  const modal = document.getElementById("modalTambahBarang");
  if (modal) modal.classList.remove("active");
  document.getElementById("formTambahBarang").reset();
  removeNewItemPhoto();

  renderKelolaBarang();
  renderKatalog();
  renderProfil();
  syncSupabaseData(true);
  showToast("Barang baru berhasil ditambahkan & tersinkron untuk semua mahasiswa!");
}

// ============================================================================
// Autentikasi (Google SSO Only + Wajib Lengkapi Profil Mahasiswa)
// ============================================================================

function openAuthModal() {
  const modal = document.getElementById("modalAuth");
  if (!modal) return;
  modal.classList.add("active");
  refreshIcons();
}

function closeAuthModal() {
  const modal = document.getElementById("modalAuth");
  if (modal) modal.classList.remove("active");
}

async function handleGoogleSso() {
  if (!window.ManawiSupabase || !window.ManawiSupabase.sb) {
    alert("Layanan autentikasi Google sedang tidak tersedia. Pastikan koneksi internet aktif.");
    return;
  }

  try {
    showToast("Menghubungkan ke Akun Google...");
    await window.ManawiSupabase.sbSignInWithGoogle();
  } catch (err) {
    console.warn("Google SSO notice:", err.message);
    showToast(`Gagal masuk dengan Google: ${err.message}`);
    alert(`Login Google gagal: ${err.message}`);
  }
}

function openCompleteProfileModal() {
  const user = store.state.currentUser;
  if (!user || !store.isUserLoggedIn()) {
    openAuthModal();
    return;
  }

  const nameInput = document.getElementById("completeProfileName");
  const nimInput = document.getElementById("completeProfileNim");
  const prodiInput = document.getElementById("completeProfileProdi");
  const waInput = document.getElementById("completeProfileWa");
  const emailHint = document.getElementById("completeProfileEmailHint");

  if (nameInput) nameInput.value = user.name && user.name !== "Tamu" ? user.name : "";
  if (nimInput) nimInput.value = user.nim || "";
  if (prodiInput) prodiInput.value = user.prodi || "";
  if (waInput) waInput.value = user.whatsapp || "";
  if (emailHint) {
    emailHint.textContent = user.email
      ? `Akun Google: ${user.email} — Lengkapi data mahasiswa Anda`
      : "Data wajib dilengkapi sebelum meminjam atau menambahkan barang";
  }

  const modal = document.getElementById("modalCompleteProfile");
  if (modal) {
    modal.classList.add("active");
    refreshIcons();
  }
}

async function handleCompleteProfileSubmit(e) {
  e.preventDefault();
  const user = store.state.currentUser;
  if (!user || !store.isUserLoggedIn()) {
    openAuthModal();
    return;
  }

  const name = document.getElementById("completeProfileName").value.trim();
  const nim = document.getElementById("completeProfileNim").value.trim();
  const prodi = document.getElementById("completeProfileProdi").value.trim();
  const wa = document.getElementById("completeProfileWa").value.trim();

  if (!name || !nim || !prodi || !wa) {
    alert("Nama Lengkap, NPM / NIM, Jurusan / Program Studi, dan Nomor WhatsApp wajib diisi semua.");
    return;
  }

  let profileSyncResult = null;
  try {
    if (window.ManawiSupabase && user.id) {
      showToast("Menyimpan profil mahasiswa...");
      profileSyncResult = await window.ManawiSupabase.updateUserProfile(user.id, {
        nama_lengkap: name,
        nim: nim,
        program_studi: prodi,
        no_whatsapp: wa
      });
    }
  } catch (err) {
    console.warn("Supabase save complete profile error:", err);
    alert(`Gagal menyimpan data profil ke server: ${err.message || "Coba lagi."}`);
    return;
  }

  store.state.currentUser = {
    ...user,
    name: name,
    nim: nim,
    prodi: prodi,
    whatsapp: wa,
    avatar: (name.split(' ').map(n => n[0]).join('').substring(0, 2) || "M").toUpperCase(),
    isLoggedIn: true,
    isProfileComplete: true
  };
  store.save();

  const modal = document.getElementById("modalCompleteProfile");
  if (modal) modal.classList.remove("active");

  updateUserHeaderState();
  renderKelolaBarang();
  renderProfil();
  renderPinjamanSaya();
  renderPermintaanTable();
  renderFavorit();
  renderDetail();
  if (profileSyncResult && profileSyncResult.metadataOnly) {
    showToast("Profil tersimpan di akun Google! (Aktifkan RLS INSERT policy tabel profiles di Supabase agar tersinkron ke DB)");
  } else {
    showToast(`Selamat datang di Manawi, ${name}!`);
  }
}

function updateUserHeaderState() {
  const user = store.state.currentUser;
  const loginBtn = document.getElementById("headerLoginBtn");
  const userWrapper = document.getElementById("headerUserWrapper");
  const avatarEl = document.getElementById("headerAvatar");
  const userNameEl = document.getElementById("headerUserName");
  const dropdownNameEl = document.getElementById("dropdownUserName");
  const dropdownNimEl = document.getElementById("dropdownUserNim");

  if (store.isUserLoggedIn()) {
    if (loginBtn) loginBtn.style.display = "none";
    if (userWrapper) userWrapper.style.display = "block";
    if (avatarEl) avatarEl.textContent = user.avatar || "M";
    if (userNameEl) userNameEl.textContent = (user.name || "Mahasiswa").split(' ')[0];
    if (dropdownNameEl) dropdownNameEl.textContent = user.name || "Mahasiswa";
    if (dropdownNimEl) {
      dropdownNimEl.textContent = (user.prodi && user.nim)
        ? `${user.prodi} · NPM ${user.nim}`
        : (user.email || "Profil belum lengkap");
    }
  } else {
    if (loginBtn) loginBtn.style.display = "block";
    if (userWrapper) userWrapper.style.display = "none";
  }
}

function toggleUserDropdown(e) {
  if (e) e.stopPropagation();
  const wrapper = document.getElementById("headerUserWrapper");
  if (wrapper) {
    wrapper.classList.toggle("active");
  }
}

function closeUserDropdown() {
  const wrapper = document.getElementById("headerUserWrapper");
  if (wrapper) {
    wrapper.classList.remove("active");
  }
}

async function handleLogout() {
  closeUserDropdown();

  try {
    if (window.ManawiSupabase && window.ManawiSupabase.sb) {
      await window.ManawiSupabase.sbSignOut();
    }
  } catch (err) {
    console.warn("Supabase signOut notice:", err);
  }

  // Clear current user state to logged out
  store.state.currentUser = {
    id: null,
    name: "Tamu",
    nim: "",
    prodi: "",
    rating: 5.0,
    onTimeRate: "100%",
    avatar: "T",
    isLoggedIn: false
  };
  store.save();

  const completeModal = document.getElementById("modalCompleteProfile");
  if (completeModal) completeModal.classList.remove("active");

  updateUserHeaderState();
  renderKelolaBarang();
  renderPinjamanSaya();
  renderPermintaanTable();
  renderFavorit();
  renderDetail();
  switchScreen("screen-landing");
  showToast("Anda telah berhasil keluar akun.");
}

let lastSupabaseSyncAt = 0;

async function syncSupabaseData(force = false) {
  if (!window.ManawiSupabase) return;
  const now = Date.now();
  if (!force && now - lastSupabaseSyncAt < 3000) return;
  lastSupabaseSyncAt = now;

  try {
    const sbItems = await window.ManawiSupabase.sbFetchItems();
    if (Array.isArray(sbItems)) {
      const sbIds = new Set(sbItems.map(i => i.id));
      const nonSbItems = store.state.items.filter(i => {
        const isUuid = typeof i.id === "string" && i.id.includes("-") && i.id.length > 20;
        return !isUuid && !sbIds.has(i.id);
      });
      store.state.items = [...sbItems, ...nonSbItems];
      store.save();
      renderKatalog();
      renderKelolaBarang();
      renderFavorit();
      renderProfil();
    }
  } catch (err) {
    console.warn("Supabase sync items notice:", err);
  }

  try {
    const sbRequests = await window.ManawiSupabase.sbFetchBorrowRequests();
    if (Array.isArray(sbRequests)) {
      const sbReqIds = new Set(sbRequests.map(r => r.id));
      const localOnlyReqs = (store.state.incomingRequests || []).filter(r => {
        const isUuid = typeof r.id === "string" && r.id.includes("-") && r.id.length > 20;
        return !isUuid && !sbReqIds.has(r.id);
      });
      store.state.incomingRequests = [...sbRequests, ...localOnlyReqs];
      store.save();
      renderPermintaanTable();
      renderPinjamanSaya();
    }
  } catch (reqErr) {
    console.warn("Supabase sync requests notice:", reqErr);
  }
}

window.toggleUserDropdown = toggleUserDropdown;
window.closeUserDropdown = closeUserDropdown;
window.handleLogout = handleLogout;
window.openAuthModal = openAuthModal;
window.closeAuthModal = closeAuthModal;
window.handleGoogleSso = handleGoogleSso;
window.openCompleteProfileModal = openCompleteProfileModal;
window.handleCompleteProfileSubmit = handleCompleteProfileSubmit;
window.openEditProfileModal = openEditProfileModal;
window.handleSaveProfile = handleSaveProfile;
window.deleteInventoryItem = deleteInventoryItem;
window.scrollCatalog = scrollCatalog;
window.openTambahBarangModal = openTambahBarangModal;
window.syncSupabaseData = syncSupabaseData;

// ============================================================================
// Global Event Binding & Initial Setup
// ============================================================================

document.addEventListener("DOMContentLoaded", async () => {
  // Initial Local Renders
  renderKatalog();
  renderPermintaanTable();
  renderPinjamanSaya();
  renderKelolaBarang();
  renderProfil();
  renderFavorit();
  updateUserHeaderState();
  refreshIcons();

  // Close dropdown menu when clicking anywhere outside
  document.addEventListener("click", (e) => {
    const wrapper = document.getElementById("headerUserWrapper");
    if (wrapper && !wrapper.contains(e.target)) {
      wrapper.classList.remove("active");
    }
  });

  // Initialize Supabase Sync
  if (window.ManawiSupabase) {
    try {
      // 1. Sync User Session (Google Auth Only)
      const sbUser = await window.ManawiSupabase.sbGetCurrentUser();
      if (sbUser) {
        store.state.currentUser = sbUser;
        store.save();
        updateUserHeaderState();
        renderKelolaBarang();
        renderProfil();
        console.log("Supabase active user session detected:", sbUser.name);

        if (!sbUser.isProfileComplete) {
          openCompleteProfileModal();
        }

        // Sync Favorites for this user
        if (window.ManawiSupabase.getFavoriteItemIds) {
          const favIds = await window.ManawiSupabase.getFavoriteItemIds(sbUser.id);
          if (favIds && favIds.length > 0) {
            store.state.favoriteItemIds = favIds;
            store.save();
            renderKatalog();
            renderFavorit();
          }
        }
      } else {
        // Ensure no stale local fake session stays logged in when Supabase session is absent
        if (store.state.currentUser && store.state.currentUser.isLoggedIn) {
          store.state.currentUser = JSON.parse(JSON.stringify(DEFAULT_STATE.currentUser));
          store.save();
          updateUserHeaderState();
          renderKelolaBarang();
          renderProfil();
        }
      }

      // 2 & 3. Sync Items & Borrow Requests from Supabase Database
      await syncSupabaseData(true);

      // 4. Listen to Auth State Changes & Realtime Items Changes
      if (window.ManawiSupabase.sb) {
        window.ManawiSupabase.sb.auth.onAuthStateChange(async (event, session) => {
          if (session && session.user) {
            const user = await window.ManawiSupabase.sbGetCurrentUser();
            if (user) {
              store.state.currentUser = user;
              store.save();
              updateUserHeaderState();
              renderKelolaBarang();
              renderProfil();
              renderDetail();
              await syncSupabaseData(true);

              if (!user.isProfileComplete) {
                openCompleteProfileModal();
              }

              if (window.ManawiSupabase.getFavoriteItemIds) {
                const favIds = await window.ManawiSupabase.getFavoriteItemIds(user.id);
                if (favIds && favIds.length > 0) {
                  store.state.favoriteItemIds = favIds;
                  store.save();
                  renderKatalog();
                  renderFavorit();
                }
              }
            }
          } else if (event === "SIGNED_OUT") {
            store.state.currentUser = JSON.parse(JSON.stringify(DEFAULT_STATE.currentUser));
            store.save();
            updateUserHeaderState();
            renderKelolaBarang();
            renderProfil();
            renderDetail();
            switchScreen("screen-landing");
          }
        });

        // Subscribe to realtime item changes so other users see additions immediately
        try {
          window.ManawiSupabase.sb
            .channel('public:items')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'items' }, () => {
              syncSupabaseData(true);
            })
            .subscribe();
        } catch (rtErr) {
          console.warn("Supabase realtime subscription notice:", rtErr);
        }
      }
    } catch (sbInitErr) {
      console.warn("Supabase initial sync info:", sbInitErr);
    }
  }

  // Navigation Tabs Binding (Desktop Header & Mobile Bottom Nav)
  document.querySelectorAll(".nav-tab-btn, .bottom-nav-item").forEach(btn => {
    btn.addEventListener("click", () => {
      const screen = btn.dataset.screen;
      if (screen) switchScreen(screen);
    });
  });

  // Category Filter Pills Binding
  document.querySelectorAll(".category-pill-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".category-pill-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      store.currentCategoryFilter = btn.dataset.category;
      renderKatalog();
    });
  });

  // Search Capsule Submissions
  const heroSearchBtn = document.getElementById("heroSearchBtn");
  if (heroSearchBtn) {
    heroSearchBtn.addEventListener("click", () => {
      const keyword = document.getElementById("heroKeyword").value.trim();
      store.searchQuery = keyword;
      switchScreen("screen-katalog");
      renderKatalog();
    });
  }

  // KTM Upload Drag & Drop
  const ktmDropzone = document.getElementById("ktmDropzone");
  const ktmFileInput = document.getElementById("ktmFileInput");

  if (ktmDropzone && ktmFileInput) {
    ktmDropzone.addEventListener("click", () => ktmFileInput.click());
    ktmFileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        handleKtmFileUpload(e.target.files[0]);
      }
    });

    ["dragenter", "dragover"].forEach(eventName => {
      ktmDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        ktmDropzone.classList.add("dragover");
      });
    });

    ["dragleave", "drop"].forEach(eventName => {
      ktmDropzone.addEventListener(eventName, (e) => {
        e.preventDefault();
        ktmDropzone.classList.remove("dragover");
      });
    });

    ktmDropzone.addEventListener("drop", (e) => {
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleKtmFileUpload(e.dataTransfer.files[0]);
      }
    });
  }

  // New Item Photo Upload Drag & Drop
  const newItemDropzone = document.getElementById("newItemDropzone");
  const newItemFileInput = document.getElementById("newItemPhotoFileInput");

  if (newItemDropzone && newItemFileInput) {
    newItemDropzone.addEventListener("click", () => newItemFileInput.click());
    newItemFileInput.addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) {
        handleNewItemPhotoUpload(e.target.files[0]);
      }
    });

    newItemDropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      newItemDropzone.classList.add("dragover");
    });
    newItemDropzone.addEventListener("dragleave", () => {
      newItemDropzone.classList.remove("dragover");
    });
    newItemDropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      newItemDropzone.classList.remove("dragover");
      if (e.dataTransfer.files && e.dataTransfer.files[0]) {
        handleNewItemPhotoUpload(e.dataTransfer.files[0]);
      }
    });
  }

  // Modal Closers (skip locked modals such as mandatory profile completion)
  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop && backdrop.dataset.lock !== "true") {
        backdrop.classList.remove("active");
      }
    });
  });

  document.querySelectorAll(".modal-close-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const modal = btn.closest(".modal-backdrop");
      if (modal && modal.dataset.lock !== "true") modal.classList.remove("active");
    });
  });

  // Global Keyboard Navigation & Escape Key Listener for Modals
  document.addEventListener("keydown", (e) => {
    const guideModal = document.getElementById("modalPanduan");
    if (guideModal && guideModal.classList.contains("active")) {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        if (guideState.step < GUIDE_STEPS[guideState.role].length - 1) {
          nextGuideStep();
        }
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        if (guideState.step > 0) {
          prevGuideStep();
        }
        return;
      }
    }

    if (e.key === "Escape" || e.key === "Esc") {
      document.querySelectorAll(".modal-backdrop.active").forEach(m => {
        if (m.dataset.lock !== "true") m.classList.remove("active");
      });
    }
  });
});

// ============================================================================
// Interactive Guide Modal ("Cara Menggunakan Manawi")
// ============================================================================

const GUIDE_STEPS = {
  borrower: [
    {
      icon: "search",
      title: "Cari & Cek Jadwal",
      desc: "Gunakan kolom pencarian atau katalog untuk menemukan barang kampus yang sedang berstatus Tersedia.",
      miniIcon: "calendar-check",
      miniText: "Filter Katalog & Slot Jam",
      miniTag: "Tersedia"
    },
    {
      icon: "id-card",
      title: "Ajukan & Verifikasi KTM",
      desc: "Klik Ajukan Pinjaman, pilih durasi jam, lalu unggah foto KTM sebagai jaminan identitas mahasiswa.",
      miniIcon: "upload-cloud",
      miniText: "Unggah Foto KTM Kampus",
      miniTag: "Terverifikasi"
    },
    {
      icon: "message-circle",
      title: "Tunggu Persetujuan & Chat WA",
      desc: "Pantau status di menu Pinjaman Saya. Setelah disetujui, hubungi pemilik lewat tombol WhatsApp untuk janjian ambil barang.",
      miniIcon: "check-circle-2",
      miniText: "Koordinasi COD via WhatsApp",
      miniTag: "Disetujui"
    },
    {
      icon: "clock",
      title: "Kembalikan Tepat Waktu",
      desc: "Perhatikan timer hitung mundur di halaman Pinjaman Saya dan kembalikan barang sesuai lokasi yang disepakati.",
      miniIcon: "map-pin",
      miniText: "Timer Aktif & Lokasi COD",
      miniTag: "Tepat Waktu"
    }
  ],
  owner: [
    {
      icon: "package-plus",
      title: "Tambah Barang",
      desc: "Buka menu Kelola Inventaris lalu unggah foto, nama, dan kondisi barang yang ingin kamu pinjamkan.",
      miniIcon: "image",
      miniText: "Kelola Inventaris Pribadi",
      miniTag: "Siap Pinjam"
    },
    {
      icon: "inbox",
      title: "Cek Permintaan Masuk",
      desc: "Buka menu Permintaan Masuk untuk melihat daftar mahasiswa yang mengajukan pinjaman beserta foto KTM mereka.",
      miniIcon: "bell",
      miniText: "Tinjau Profil & Foto KTM",
      miniTag: "Menunggu"
    },
    {
      icon: "check-circle-2",
      title: "Setujui atau Tolak",
      desc: "Verifikasi jadwal dan KTM peminjam, lalu klik Setujui agar barang otomatis berstatus Dipinjam.",
      miniIcon: "shield-check",
      miniText: "Status Inventaris Sinkron",
      miniTag: "Dipinjam"
    },
    {
      icon: "rotate-ccw",
      title: "Konfirmasi Pengembalian",
      desc: "Setelah barang kembali dengan aman, tandai transaksi selesai atau atur ulang status ketersediaan di Kelola Inventaris.",
      miniIcon: "package",
      miniText: "Aktifkan Kembali Ketersediaan",
      miniTag: "Selesai"
    }
  ]
};

const guideState = {
  role: "borrower",
  step: 0,
  direction: "fade-in"
};

function renderGuideStep() {
  const steps = GUIDE_STEPS[guideState.role] || GUIDE_STEPS.borrower;
  const current = steps[guideState.step] || steps[0];
  const container = document.getElementById("guideSlideContainer");
  const dotsRow = document.getElementById("guideDotsRow");
  const segmented = document.querySelector(".guide-segmented-control");
  const tabBorrower = document.getElementById("guideTabBorrower");
  const tabOwner = document.getElementById("guideTabOwner");
  const btnPrev = document.getElementById("btnGuidePrev");
  const btnNext = document.getElementById("btnGuideNext");

  if (segmented) {
    segmented.classList.toggle("role-owner", guideState.role === "owner");
  }
  if (tabBorrower) {
    const isBorrower = guideState.role === "borrower";
    tabBorrower.classList.toggle("active", isBorrower);
    tabBorrower.setAttribute("aria-selected", String(isBorrower));
  }
  if (tabOwner) {
    const isOwner = guideState.role === "owner";
    tabOwner.classList.toggle("active", isOwner);
    tabOwner.setAttribute("aria-selected", String(isOwner));
  }

  if (container) {
    container.innerHTML = `
      <div class="guide-step-card ${guideState.direction}">
        <div class="guide-illustration-stage" aria-hidden="true">
          <div class="guide-pulse-ring"></div>
          <div class="guide-icon-circle">
            <i data-lucide="${current.icon}"></i>
          </div>
        </div>
        <span class="guide-step-badge">Langkah ${guideState.step + 1} dari ${steps.length}</span>
        <h4 class="guide-step-title">${current.title}</h4>
        <p class="guide-step-desc">${current.desc}</p>
        <div class="guide-mini-ui">
          <span class="guide-mini-ui-left">
            <i data-lucide="${current.miniIcon}"></i>
            <span>${current.miniText}</span>
          </span>
          <span class="guide-mini-ui-tag">${current.miniTag}</span>
        </div>
      </div>
    `;
  }

  if (dotsRow) {
    dotsRow.innerHTML = steps.map((_, idx) => `
      <button type="button"
              class="guide-dot-btn ${idx === guideState.step ? "active" : ""}"
              onclick="goToGuideStep(${idx})"
              aria-label="Langkah ${idx + 1}"></button>
    `).join("");
  }

  if (btnPrev) {
    btnPrev.disabled = guideState.step === 0;
  }

  if (btnNext) {
    const isLast = guideState.step === steps.length - 1;
    btnNext.classList.toggle("is-final", isLast);
    btnNext.innerHTML = isLast
      ? `<span>Mengerti, Mulai Pakai</span><i data-lucide="check"></i>`
      : `<span>Lanjut</span><i data-lucide="chevron-right"></i>`;
  }

  refreshIcons();
}

function openGuideModal(defaultRole = "borrower") {
  guideState.role = defaultRole === "owner" ? "owner" : "borrower";
  guideState.step = 0;
  guideState.direction = "fade-in";

  const modal = document.getElementById("modalPanduan");
  if (modal) {
    modal.classList.add("active");
    renderGuideStep();
  }
}

function closeGuideModal() {
  const modal = document.getElementById("modalPanduan");
  if (modal) {
    modal.classList.remove("active");
  }
}

function switchGuideRole(role) {
  if (guideState.role === role) return;
  guideState.role = role === "owner" ? "owner" : "borrower";
  guideState.step = 0;
  guideState.direction = "fade-in";
  renderGuideStep();
}

function goToGuideStep(targetIdx) {
  const steps = GUIDE_STEPS[guideState.role] || GUIDE_STEPS.borrower;
  if (targetIdx < 0 || targetIdx >= steps.length || targetIdx === guideState.step) return;
  guideState.direction = targetIdx > guideState.step ? "slide-in-right" : "slide-in-left";
  guideState.step = targetIdx;
  renderGuideStep();
}

function prevGuideStep() {
  if (guideState.step > 0) {
    guideState.direction = "slide-in-left";
    guideState.step -= 1;
    renderGuideStep();
  }
}

function nextGuideStep() {
  const steps = GUIDE_STEPS[guideState.role] || GUIDE_STEPS.borrower;
  if (guideState.step < steps.length - 1) {
    guideState.direction = "slide-in-right";
    guideState.step += 1;
    renderGuideStep();
  } else {
    closeGuideModal();
  }
}

// ============================================================================
// Footer Interactive Modal Handlers
// ============================================================================

function openFooterModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add("active");
    refreshIcons();
  }
}

function closeFooterModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove("active");
  }
}

let guideSpotlightTimer = null;

function focusHeaderGuide() {
  window.scrollTo({ top: 0, behavior: "smooth" });

  const guideBtn = document.getElementById("headerGuideBtn");
  if (!guideBtn) return;

  // Hapus hint lama jika ada
  const oldHint = document.getElementById("guidePointerHint");
  if (oldHint) oldHint.remove();
  if (guideSpotlightTimer) clearTimeout(guideSpotlightTimer);

  guideBtn.classList.remove("guide-spotlight");
  void guideBtn.offsetWidth;
  guideBtn.classList.add("guide-spotlight");

  // Tampilkan balon penunjuk tepat di bawah tombol Panduan di header
  setTimeout(() => {
    const rect = guideBtn.getBoundingClientRect();
    const hint = document.createElement("div");
    hint.id = "guidePointerHint";
    hint.className = "guide-pointer-hint";
    hint.innerHTML = `<i data-lucide="arrow-up" style="width:14px;height:14px;"></i><span>Klik tombol Panduan ini</span>`;
    document.body.appendChild(hint);
    refreshIcons();

    const hintRect = hint.getBoundingClientRect();
    const leftPos = Math.max(12, Math.min(window.innerWidth - hintRect.width - 12, rect.left + rect.width / 2 - hintRect.width / 2));
    hint.style.top = `${rect.bottom + 10}px`;
    hint.style.left = `${leftPos}px`;

    guideSpotlightTimer = setTimeout(() => {
      guideBtn.classList.remove("guide-spotlight");
      hint.remove();
    }, 3500);
  }, 400);
}

window.focusHeaderGuide = focusHeaderGuide;
window.openGuideModal = openGuideModal;
window.closeGuideModal = closeGuideModal;
window.switchGuideRole = switchGuideRole;
window.goToGuideStep = goToGuideStep;
window.prevGuideStep = prevGuideStep;
window.nextGuideStep = nextGuideStep;
window.openFooterModal = openFooterModal;
window.closeFooterModal = closeFooterModal;
window.refreshIcons = refreshIcons;
window.fileToCompressedDataUrl = fileToCompressedDataUrl;
