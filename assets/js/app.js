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

const ID_SHORT_MONTHS = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

function getLocalDateString(dateObj = new Date()) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, "0");
  const d = String(dateObj.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function formatShortDateId(isoDate) {
  if (!isoDate || typeof isoDate !== "string") return "";
  const parts = isoDate.split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return isoDate;
  return `${parts[2]} ${ID_SHORT_MONTHS[parts[1] - 1] || ""}`;
}

function formatDurationSummary(totalMinutes) {
  if (!totalMinutes || totalMinutes <= 0) return "0 Menit";
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const mins = totalMinutes % 60;
  const parts = [];
  if (days > 0) parts.push(`${days} Hari`);
  if (hours > 0) parts.push(`${hours} Jam`);
  if (mins > 0 && days === 0) parts.push(`${mins} Menit`);
  return parts.join(" ");
}

function formatLoanScheduleLabel({ startDate, endDate, startTime, endTime }) {
  if (!startDate || !startTime || !endTime) {
    return startTime && endTime ? `${startTime} - ${endTime}` : "-";
  }
  const resolvedEnd = endDate || startDate;
  const sDt = new Date(`${startDate}T${startTime}:00`);
  const eDt = new Date(`${resolvedEnd}T${endTime}:00`);
  const diffMins = (!isNaN(sDt) && !isNaN(eDt) && eDt > sDt) ? Math.round((eDt - sDt) / 60000) : 0;
  const durLabel = diffMins > 0 ? formatDurationSummary(diffMins) : "";

  if (resolvedEnd !== startDate) {
    return `${formatShortDateId(startDate)} (${startTime}) - ${formatShortDateId(resolvedEnd)} (${endTime})${durLabel ? ` • ${durLabel}` : ""}`;
  }
  return `${formatShortDateId(startDate)} • ${startTime} - ${endTime}${durLabel ? ` (${durLabel})` : ""}`;
}

const SVG_ICONS = {
  itemDefault: makeSvgUri(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400" fill="none"><rect width="400" height="400" fill="#f1f5f9"/><g stroke="#94a3b8" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M200 120l75 42v76l-75 42-75-42v-76l75-42z"/><path d="M125 162l75 42 75-42"/><path d="M200 204v76"/></g></svg>`),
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
    whatsapp: "",
    rating: 5.0,
    onTimeRate: "100%",
    avatar: "T",
    isLoggedIn: false
  },
  items: [],
  incomingRequests: [],
  activeLoan: null
};

// ============================================================================
// State Manager with LocalStorage Persistence (Zero Dummy Seed Data)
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

    // Bersihkan seluruh data dummy / seed bawaan lama yang mungkin tersisa di LocalStorage
    const LEGACY_SEED_ITEM_IDS = new Set([
      "item-1", "item-2", "item-3", "item-4", "item-5", "item-6", "item-7", "item-8"
    ]);
    const LEGACY_SEED_REQ_IDS = new Set(["req-demo-1", "req-demo-2"]);

    this.state.items = Array.isArray(this.state.items)
      ? this.state.items.filter(item => item && !LEGACY_SEED_ITEM_IDS.has(item.id))
      : [];

    this.state.incomingRequests = Array.isArray(this.state.incomingRequests)
      ? this.state.incomingRequests.filter(req => req && !LEGACY_SEED_REQ_IDS.has(req.id))
      : [];

    // Sanitize all item images
    this.state.items.forEach(item => {
      if (item.image) {
        item.image = cleanImageUrl(item.image);
      }
    });
    this.save();

    // Clear stale non-Supabase / fake demo sessions on startup if stored
    if (this.state.currentUser && this.state.currentUser.isLoggedIn) {
      const uid = String(this.state.currentUser.id || "");
      const isValidUuid = uid.includes("-") && uid.length > 20 && !uid.startsWith("user-");
      if (!isValidUuid) {
        this.state.currentUser = JSON.parse(JSON.stringify(DEFAULT_STATE.currentUser));
        this.save();
      }
    }

    const todayStr = getLocalDateString();
    this.selectedItemId = null;
    this.scheduleMode = "slots"; // "slots" | "flexible"
    this.slotDate = todayStr;
    this.selectedTimeSlots = ["09:00 - 10:00"];
    this.flexStartDate = todayStr;
    this.flexStartTime = "18:00";
    this.flexEndDate = todayStr;
    this.flexEndTime = "21:00";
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
    const activeStatuses = new Set(["disetujui", "sedang dipinjam", "approved", "active"]);
    const completedStatuses = new Set(["selesai", "completed", "returned"]);
    return this.state.incomingRequests.filter(req => {
      const isBorrower = (user.id && req.borrower && req.borrower.id === user.id) ||
                         (user.nim && req.borrower && req.borrower.nim === user.nim);
      const statusNorm = String(req.status || "").trim().toLowerCase();
      return isBorrower && !completedStatuses.has(statusNorm) && activeStatuses.has(statusNorm);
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

function buildCatalogEmptyStateHtml() {
  return `
    <div class="catalog-empty-state">
      <div class="catalog-empty-icon">
        <i data-lucide="package-open"></i>
      </div>
      <h3 class="catalog-empty-title">Belum ada barang terdaftar di katalog</h3>
      <p class="catalog-empty-desc">Tambahkan perlengkapan kuliah atau inventaris pribadi untuk mulai dipinjam komunitas.</p>
      <button type="button" class="btn-empty-add-item" onclick="openTambahBarangModal()">
        <i data-lucide="plus"></i>
        <span>Tambah Barang</span>
      </button>
    </div>
  `;
}

function renderKatalog() {
  const grid = document.getElementById("katalogGrid");
  const landingGrid = document.getElementById("landingPreviewGrid");
  const allItems = Array.isArray(store.state.items) ? store.state.items : [];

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
        <img class="listing-image" src="${cleanImageUrl(item.image)}" alt="${(item.title || '').replace(/"/g, '&quot;')}" loading="lazy" onerror="this.onerror=null;this.src=SVG_ICONS.itemDefault" />
        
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

  // Render Preview Landing Grid (selalu bersih menampilkan empty state jika belum ada barang sama sekali)
  if (landingGrid) {
    if (allItems.length === 0) {
      landingGrid.innerHTML = buildCatalogEmptyStateHtml();
    } else {
      const landingItems = allItems.slice(0, 15);
      landingGrid.innerHTML = landingItems.map(renderCardHtml).join("");
    }
  }

  // Render Katalog Utama (dengan filter kategori & kata kunci)
  if (grid) {
    if (allItems.length === 0) {
      grid.innerHTML = buildCatalogEmptyStateHtml();
      refreshIcons();
      return;
    }

    let items = allItems;

    // Apply category filter
    if (store.currentCategoryFilter && store.currentCategoryFilter !== "Semua") {
      items = items.filter(i => i.category === store.currentCategoryFilter);
    }

    // Apply search query
    if (store.searchQuery.trim()) {
      const q = store.searchQuery.toLowerCase();
      items = items.filter(i => 
        (i.title || "").toLowerCase().includes(q) || 
        (i.category || "").toLowerCase().includes(q) ||
        (i.owner && i.owner.name ? i.owner.name.toLowerCase().includes(q) : false)
      );
    }

    if (items.length === 0) {
      grid.innerHTML = `
        <div class="catalog-empty-state">
          <div class="catalog-empty-icon">
            <i data-lucide="search-x"></i>
          </div>
          <h3 class="catalog-empty-title">Tidak ada barang yang cocok</h3>
          <p class="catalog-empty-desc">Coba ubah kata kunci pencarian atau pilih kategori lain.</p>
          <button type="button" class="btn-empty-add-item" onclick="resetSearch()">Reset Filter</button>
        </div>
      `;
    } else {
      grid.innerHTML = items.map(renderCardHtml).join("");
    }
  }

  refreshIcons();
}

function openItemDetail(id) {
  const todayStr = getLocalDateString();
  store.selectedItemId = id;
  store.scheduleMode = "slots";
  store.slotDate = todayStr;
  store.flexStartDate = todayStr;
  store.flexStartTime = "18:00";
  store.flexEndDate = todayStr;
  store.flexEndTime = "21:00";

  const item = store.getItem(id);
  if (item && Array.isArray(item.slots)) {
    const firstAvail = item.slots.find(s => isSlotAvailableOnDate(item, s, todayStr));
    store.selectedTimeSlots = firstAvail ? [firstAvail.time] : [];
  } else {
    store.selectedTimeSlots = ["09:00 - 10:00"];
  }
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

function filterKatalogCategory(category) {
  store.currentCategoryFilter = category || "Semua";
  store.searchQuery = "";
  const searchInput = document.getElementById("searchBarKeyword");
  if (searchInput) searchInput.value = "";
  document.querySelectorAll(".category-pill-btn").forEach(b => {
    b.classList.toggle("active", b.dataset.category === store.currentCategoryFilter);
  });
  switchScreen("screen-katalog");
  renderKatalog();
}
window.filterKatalogCategory = filterKatalogCategory;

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

function isSlotAvailableOnDate(item, slot, dateStr) {
  if (!slot || slot.available === false) return false;
  if (!item || !dateStr) return true;

  const parts = (slot.time || "").split(" - ");
  if (parts.length !== 2) return true;
  const slotStartMs = new Date(`${dateStr}T${parts[0].trim()}:00`).getTime();
  const slotEndMs = new Date(`${dateStr}T${parts[1].trim()}:00`).getTime();
  if (isNaN(slotStartMs) || isNaN(slotEndMs)) return true;

  const activeStatuses = new Set(["Disetujui", "Sedang Dipinjam"]);
  const overlapping = (store.state.incomingRequests || []).some(req => {
    if (!req || req.itemId !== item.id || !activeStatuses.has(req.status)) return false;
    if (!req.startDate || !req.startTime || !req.endTime) return false;
    const rEndDate = req.endDate || req.startDate;
    const reqStartMs = new Date(`${req.startDate}T${req.startTime}:00`).getTime();
    const reqEndMs = new Date(`${rEndDate}T${req.endTime}:00`).getTime();
    if (isNaN(reqStartMs) || isNaN(reqEndMs)) return false;
    return slotStartMs < reqEndMs && slotEndMs > reqStartMs;
  });
  return !overlapping;
}

function getSelectedScheduleInfo() {
  const todayStr = getLocalDateString();
  const mode = store.scheduleMode === "flexible" ? "flexible" : "slots";

  if (mode === "flexible") {
    const startDate = store.flexStartDate || todayStr;
    const startTime = store.flexStartTime || "";
    const endDate = store.flexEndDate || startDate;
    const endTime = store.flexEndTime || "";

    if (!startDate || !startTime || !endDate || !endTime) {
      return {
        mode,
        valid: false,
        errorMsg: "Lengkapi tanggal dan jam mulai maupun rencana kembali.",
        startDate,
        endDate,
        startTime,
        endTime,
        summaryLabel: "-",
        ctaText: "Ajukan Peminjaman (Lengkapi Jadwal)"
      };
    }

    const startDt = new Date(`${startDate}T${startTime}:00`);
    const endDt = new Date(`${endDate}T${endTime}:00`);
    if (isNaN(startDt.getTime()) || isNaN(endDt.getTime()) || endDt <= startDt) {
      return {
        mode,
        valid: false,
        errorMsg: "Waktu rencana kembali harus lebih besar dari waktu mulai pinjam.",
        startDate,
        endDate,
        startTime,
        endTime,
        summaryLabel: "-",
        ctaText: "Ajukan Peminjaman (Jadwal Belum Valid)"
      };
    }

    const diffMins = Math.round((endDt.getTime() - startDt.getTime()) / 60000);
    const durText = formatDurationSummary(diffMins);
    const isCrossDay = endDate !== startDate;
    const ctaText = isCrossDay
      ? `Ajukan Peminjaman (${durText} • ${formatShortDateId(startDate)} - ${formatShortDateId(endDate)})`
      : `Ajukan Peminjaman (${startTime} - ${endTime} • ${durText})`;

    return {
      mode,
      valid: true,
      errorMsg: "",
      startDate,
      endDate,
      startTime,
      endTime,
      diffMinutes: diffMins,
      summaryLabel: formatLoanScheduleLabel({ startDate, endDate, startTime, endTime }),
      ctaText
    };
  }

  // Mode 1: Slot Cepat (Jam Kuliah 08:00 - 17:00)
  const slotDate = store.slotDate || todayStr;
  const sortedSlots = [...(store.selectedTimeSlots || [])].sort((a, b) => a.localeCompare(b));
  const count = sortedSlots.length;
  if (count === 0) {
    return {
      mode: "slots",
      valid: false,
      errorMsg: "Silakan pilih minimal satu slot waktu peminjaman.",
      startDate: slotDate,
      endDate: slotDate,
      startTime: "09:00",
      endTime: "10:00",
      summaryLabel: "-",
      ctaText: slotDate === todayStr
        ? "Ajukan Peminjaman di Jam Ini (0 Jam Dipilih)"
        : `Ajukan Peminjaman (${formatShortDateId(slotDate)} • 0 Jam Dipilih)`
    };
  }

  const firstParts = sortedSlots[0].split(" - ");
  const lastParts = sortedSlots[count - 1].split(" - ");
  const startTime = (firstParts[0] || "09:00").trim();
  const endTime = (lastParts[1] || "10:00").trim();

  const startDt = new Date(`${slotDate}T${startTime}:00`);
  const endDt = new Date(`${slotDate}T${endTime}:00`);
  const diffMins = (!isNaN(startDt) && !isNaN(endDt) && endDt > startDt)
    ? Math.round((endDt - startDt) / 60000)
    : count * 60;

  const ctaText = slotDate === todayStr
    ? `Ajukan Peminjaman di Jam Ini (${count} Jam Dipilih)`
    : `Ajukan Peminjaman (${formatShortDateId(slotDate)} • ${count} Jam Dipilih)`;

  return {
    mode: "slots",
    valid: true,
    errorMsg: "",
    startDate: slotDate,
    endDate: slotDate,
    startTime,
    endTime,
    diffMinutes: diffMins,
    summaryLabel: `${formatShortDateId(slotDate)} • ${sortedSlots.join(", ")}`,
    ctaText
  };
}

function updateScheduleActionUI() {
  const sched = getSelectedScheduleInfo();
  const validationEl = document.getElementById("flexScheduleValidation");
  const validationTextEl = document.getElementById("flexScheduleValidationText");
  const ctaBtn = document.getElementById("btnAjukanPinjam");

  if (validationEl && validationTextEl) {
    if (store.scheduleMode === "flexible" && !sched.valid && sched.errorMsg) {
      validationTextEl.textContent = sched.errorMsg;
      validationEl.style.display = "flex";
    } else {
      validationEl.style.display = "none";
    }
  }

  if (ctaBtn) {
    if (store.isUserLoggedIn()) {
      ctaBtn.textContent = sched.ctaText;
      ctaBtn.classList.toggle("is-schedule-invalid", store.scheduleMode === "flexible" && !sched.valid);
    } else {
      ctaBtn.innerHTML = `<i data-lucide="lock" style="width: 16px; height: 16px; margin-right: 6px;"></i> Login Mahasiswa untuk Meminjam Barang Ini`;
      ctaBtn.classList.remove("is-schedule-invalid");
      refreshIcons();
    }
  }
}

function renderDetail() {
  const item = store.getItem(store.selectedItemId) || store.state.items[0];
  const container = document.getElementById("detailViewContainer");
  if (!container) return;

  if (!item) {
    container.innerHTML = buildCatalogEmptyStateHtml();
    refreshIcons();
    return;
  }

  const todayStr = getLocalDateString();
  if (!store.slotDate || store.slotDate < todayStr) store.slotDate = todayStr;
  if (!store.flexStartDate || store.flexStartDate < todayStr) store.flexStartDate = todayStr;
  if (!store.flexEndDate || store.flexEndDate < store.flexStartDate) store.flexEndDate = store.flexStartDate;

  const isFlexMode = store.scheduleMode === "flexible";
  const slotList = Array.isArray(item.slots) ? item.slots : [];
  store.selectedTimeSlots = (store.selectedTimeSlots || []).filter(t => {
    const found = slotList.find(s => s.time === t);
    return found ? isSlotAvailableOnDate(item, found, store.slotDate) : false;
  });

  const sched = getSelectedScheduleInfo();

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
          <div class="schedule-mode-switcher ${isFlexMode ? 'mode-flexible' : ''}" role="tablist" aria-label="Mode Jadwal Peminjaman">
            <div class="schedule-mode-slider"></div>
            <button type="button"
                    class="schedule-mode-btn ${!isFlexMode ? 'active' : ''}"
                    onclick="setScheduleMode('slots')"
                    role="tab"
                    aria-selected="${!isFlexMode}">
              <i data-lucide="clock"></i>
              <span>Slot Cepat (Jam Kuliah)</span>
            </button>
            <button type="button"
                    class="schedule-mode-btn ${isFlexMode ? 'active' : ''}"
                    onclick="setScheduleMode('flexible')"
                    role="tab"
                    aria-selected="${isFlexMode}">
              <i data-lucide="calendar-range"></i>
              <span>Multi-Hari / Luar Jam</span>
            </button>
          </div>

          ${!isFlexMode ? `
            <div class="schedule-picker-header">
              <div class="slot-date-picker-wrap">
                <label for="slotDateInput">Tanggal:</label>
                <input type="date"
                       id="slotDateInput"
                       class="schedule-date-input-mini"
                       value="${store.slotDate}"
                       min="${todayStr}"
                       onchange="handleSlotDateChange(this.value)" />
              </div>
              <div class="slot-legend">
                <span class="slot-legend-item"><span class="legend-dot available"></span> Kosong</span>
                <span class="slot-legend-item"><span class="legend-dot selected"></span> Dipilih</span>
                <span class="slot-legend-item"><span class="legend-dot booked"></span> Terpakai</span>
              </div>
            </div>

            <div class="time-slots-grid" id="detailTimeSlotsGrid">
              ${slotList.map(slot => {
                const isAvail = isSlotAvailableOnDate(item, slot, store.slotDate);
                const isSelected = isAvail && store.selectedTimeSlots.includes(slot.time);
                return `
                  <button type="button" 
                          class="time-slot-btn ${isAvail ? (isSelected ? 'selected' : '') : 'booked'}" 
                          ${!isAvail ? 'disabled' : ''} 
                          onclick="toggleSelectSlot('${slot.time}')">
                    ${slot.time}
                  </button>
                `;
              }).join("")}
            </div>
          ` : `
            <div class="flexible-schedule-box" id="flexibleScheduleBox">
              <div class="flex-schedule-row">
                <div class="flex-schedule-group-label">
                  <i data-lucide="calendar-plus"></i>
                  <span>Mulai Pinjam</span>
                </div>
                <div class="flex-schedule-inputs">
                  <div class="flex-input-field">
                    <label for="flexStartDate">Tanggal Mulai</label>
                    <input type="date"
                           id="flexStartDate"
                           class="schedule-input-control"
                           value="${store.flexStartDate}"
                           min="${todayStr}"
                           oninput="handleFlexibleScheduleChange()"
                           onchange="handleFlexibleScheduleChange()" />
                  </div>
                  <div class="flex-input-field">
                    <label for="flexStartTime">Jam Mulai</label>
                    <input type="time"
                           id="flexStartTime"
                           class="schedule-input-control"
                           value="${store.flexStartTime}"
                           oninput="handleFlexibleScheduleChange()"
                           onchange="handleFlexibleScheduleChange()" />
                  </div>
                </div>
              </div>

              <div class="flex-schedule-row">
                <div class="flex-schedule-group-label">
                  <i data-lucide="calendar-check"></i>
                  <span>Rencana Kembali</span>
                </div>
                <div class="flex-schedule-inputs">
                  <div class="flex-input-field">
                    <label for="flexEndDate">Tanggal Kembali</label>
                    <input type="date"
                           id="flexEndDate"
                           class="schedule-input-control"
                           value="${store.flexEndDate}"
                           min="${store.flexStartDate}"
                           oninput="handleFlexibleScheduleChange()"
                           onchange="handleFlexibleScheduleChange()" />
                  </div>
                  <div class="flex-input-field">
                    <label for="flexEndTime">Jam Kembali</label>
                    <input type="time"
                           id="flexEndTime"
                           class="schedule-input-control"
                           value="${store.flexEndTime}"
                           oninput="handleFlexibleScheduleChange()"
                           onchange="handleFlexibleScheduleChange()" />
                  </div>
                </div>
              </div>

              <div id="flexScheduleValidation" class="schedule-validation-msg" style="display: ${!sched.valid && sched.errorMsg ? 'flex' : 'none'};">
                <i data-lucide="alert-circle"></i>
                <span id="flexScheduleValidationText">${sched.errorMsg || ''}</span>
              </div>
            </div>
          `}
        </div>

        <button class="btn-primary-action ${isFlexMode && !sched.valid ? 'is-schedule-invalid' : ''}" id="btnAjukanPinjam" onclick="goToLoanForm()">
          ${store.isUserLoggedIn()
            ? sched.ctaText
            : `<i data-lucide="lock" style="width: 16px; height: 16px; margin-right: 6px;"></i> Login Mahasiswa untuk Meminjam Barang Ini`}
        </button>
      </div>
    </div>
  `;
  refreshIcons();
}

function setScheduleMode(mode) {
  store.scheduleMode = mode === "flexible" ? "flexible" : "slots";
  renderDetail();
}

function handleSlotDateChange(val) {
  const todayStr = getLocalDateString();
  store.slotDate = val && val >= todayStr ? val : todayStr;
  renderDetail();
}

function handleFlexibleScheduleChange() {
  const todayStr = getLocalDateString();
  const startDateEl = document.getElementById("flexStartDate");
  const startTimeEl = document.getElementById("flexStartTime");
  const endDateEl = document.getElementById("flexEndDate");
  const endTimeEl = document.getElementById("flexEndTime");

  if (startDateEl) {
    store.flexStartDate = startDateEl.value || todayStr;
  }
  if (startTimeEl) {
    store.flexStartTime = startTimeEl.value;
  }
  if (endDateEl) {
    endDateEl.min = store.flexStartDate || todayStr;
    if (endDateEl.value && store.flexStartDate && endDateEl.value < store.flexStartDate) {
      endDateEl.value = store.flexStartDate;
    }
    store.flexEndDate = endDateEl.value || store.flexStartDate;
  }
  if (endTimeEl) {
    store.flexEndTime = endTimeEl.value;
  }
  updateScheduleActionUI();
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

  const sched = getSelectedScheduleInfo();
  if (!sched.valid) {
    if (store.scheduleMode === "flexible") {
      updateScheduleActionUI();
      showToast(sched.errorMsg);
      const endTimeEl = document.getElementById("flexEndTime");
      if (endTimeEl) endTimeEl.focus();
    } else {
      alert(sched.errorMsg || "Silakan pilih minimal satu slot waktu peminjaman.");
    }
    return;
  }
  switchScreen("screen-pinjam-form");
}

// ============================================================================
// Layar 4: Formulir Peminjaman & Upload Foto KTM
// ============================================================================

function syncCustomCodInputVisibility(focusWhenShown = false) {
  const codSelectEl = document.getElementById("formCodLocation");
  const codCustomInputEl = document.getElementById("formCodLocationCustom");
  if (!codSelectEl || !codCustomInputEl) return;

  if (codSelectEl.value === "custom") {
    codCustomInputEl.classList.remove("hidden");
    codCustomInputEl.style.display = "block";
    if (focusWhenShown) codCustomInputEl.focus();
  } else {
    codCustomInputEl.classList.add("hidden");
    codCustomInputEl.style.display = "none";
    codCustomInputEl.value = "";
  }
}

function renderPinjamForm() {
  const item = store.getItem(store.selectedItemId) || store.state.items[0];
  const user = store.state.currentUser;
  const sched = getSelectedScheduleInfo();

  const borrowerNameEl = document.getElementById("formBorrowerName");
  const borrowerNimEl = document.getElementById("formBorrowerNim");
  const borrowerProdiEl = document.getElementById("formBorrowerProdi");
  const formItemTitleEl = document.getElementById("formItemTitle");
  const formTimeSlotsEl = document.getElementById("formTimeSlots");

  if (borrowerNameEl) borrowerNameEl.value = user.name;
  if (borrowerNimEl) borrowerNimEl.value = user.nim;
  if (borrowerProdiEl) borrowerProdiEl.value = user.prodi;
  if (formItemTitleEl && item) formItemTitleEl.value = item.title;
  if (formTimeSlotsEl) formTimeSlotsEl.value = sched.summaryLabel;

  const borrowerWaEl = document.getElementById("formBorrowerWa");
  if (borrowerWaEl) {
    borrowerWaEl.value = user.whatsapp || "";
  }

  syncCustomCodInputVisibility(false);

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

  const codSelectEl = document.getElementById("formCodLocation");
  const codCustomInputEl = document.getElementById("formCodLocationCustom");
  let codLocation = codSelectEl ? codSelectEl.value : "";

  if (codLocation === "custom") {
    const customCodVal = codCustomInputEl ? codCustomInputEl.value.trim() : "";
    if (!customCodVal) {
      showToast("Mohon isi lokasi titik temu COD terlebih dahulu.");
      alert("Silakan ketik lokasi titik temu COD yang Anda inginkan sebelum mengirim pengajuan.");
      if (codCustomInputEl) {
        codCustomInputEl.classList.remove("hidden");
        codCustomInputEl.style.display = "block";
        codCustomInputEl.focus();
      }
      return;
    }
    codLocation = customCodVal;
  }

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

  const sched = getSelectedScheduleInfo();
  if (!sched.valid) {
    alert(sched.errorMsg || "Jadwal peminjaman belum valid. Silakan periksa kembali.");
    return;
  }

  const ownerContact = item.owner ? (item.owner.whatsapp || item.owner.kontak_pemilik || "081234567000") : "081234567000";
  const initialRemainingSeconds = Math.max(60, (sched.diffMinutes || 60) * 60);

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
    startDate: sched.startDate,
    endDate: sched.endDate,
    startTime: sched.startTime,
    endTime: sched.endTime,
    timeDuration: sched.summaryLabel,
    codLocation: codLocation,
    ktmPhoto: ktmFinalPhoto,
    ktm_url: ktmFinalPhoto,
    ktm_image: ktmFinalPhoto,
    foto_ktm_url: ktmFinalPhoto,
    status: "Menunggu",
    remainingSeconds: initialRemainingSeconds
  };

  // Try inserting request into Supabase borrow_requests using existing columns
  if (window.ManawiSupabase && user.id && item.id && item.id.includes("-") && item.id.length > 20) {
    try {
      const dbCodLocation = (sched.endDate && sched.endDate !== sched.startDate)
        ? `${codLocation} [Kembali: ${sched.endDate}]`
        : codLocation;
      await window.ManawiSupabase.sbCreateBorrowRequest({
        item_id: item.id,
        borrower_id: user.id,
        tanggal_pinjam: sched.startDate,
        jam_mulai: sched.startTime + ':00',
        jam_selesai: sched.endTime + ':00',
        lokasi_cod: dbCodLocation,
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
  if (codSelectEl) {
    codSelectEl.selectedIndex = 0;
    syncCustomCodInputVisibility(false);
  }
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
          <span style="font-weight: 600; font-size: 13px; color: ${['selesai', 'completed', 'returned'].includes(String(req.status || '').trim().toLowerCase()) ? 'var(--color-hof)' : '#c51d24'};">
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

  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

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
  const countdownLabelEl = container.querySelector(".countdown-label");
  const itemNameEl = document.getElementById("loanItemName");
  const locationEl = document.getElementById("loanReturnLocation");
  const ownerEl = document.getElementById("loanOwnerName");
  const scheduleEl = document.getElementById("loanScheduleText");
  const itemImageEl = document.getElementById("loanItemImage");
  const trackFill = document.getElementById("stepperTrackFill");

  // Resolve item image from items array using itemId
  const itemObj = store.state.items.find(i => i.id === loan.itemId);
  const itemImgSrc = itemObj ? cleanImageUrl(itemObj.image) : 'https://placehold.co/400x400/f1f5f9/64748b?text=Barang';
  if (itemImageEl) itemImageEl.src = itemImgSrc;

  if (itemNameEl) itemNameEl.textContent = loan.itemTitle;
  if (locationEl) locationEl.textContent = loan.codLocation || "Lobby Perpustakaan Pusat";
  if (ownerEl) ownerEl.textContent = `${loan.ownerName || 'Pemilik Barang'}`;
  if (scheduleEl) {
    const resolvedSchedule = (loan.startDate && loan.startTime && loan.endTime)
      ? formatLoanScheduleLabel({ startDate: loan.startDate, endDate: loan.endDate || loan.startDate, startTime: loan.startTime, endTime: loan.endTime })
      : (loan.timeDuration || "-");
    scheduleEl.textContent = resolvedSchedule;
  }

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

  if (!loan.remainingSeconds) loan.remainingSeconds = 3540; // fallback jika jadwal legacy tidak punya timestamp

  function tick() {
    let labelText = "SISA WAKTU PEMINJAMAN";
    let secsLeft = 0;
    let isUpcoming = false;
    let isOverdue = false;

    if (loan.startDate && loan.startTime && loan.endTime) {
      const endDateStr = loan.endDate || loan.startDate;
      const startMs = new Date(`${loan.startDate}T${loan.startTime}:00`).getTime();
      const endMs = new Date(`${endDateStr}T${loan.endTime}:00`).getTime();
      const nowMs = Date.now();

      if (!isNaN(startMs) && !isNaN(endMs)) {
        if (nowMs < startMs) {
          isUpcoming = true;
          labelText = "MULAI PINJAM DALAM";
          secsLeft = Math.max(0, Math.floor((startMs - nowMs) / 1000));
        } else if (nowMs < endMs) {
          secsLeft = Math.max(0, Math.floor((endMs - nowMs) / 1000));
        } else {
          isOverdue = true;
          labelText = "BATAS WAKTU KEMBALI";
          secsLeft = 0;
        }
      }
    } else {
      if (loan.remainingSeconds > 0) {
        loan.remainingSeconds -= 1;
      }
      secsLeft = Math.max(0, loan.remainingSeconds);
    }

    const days = Math.floor(secsLeft / 86400);
    const hours = Math.floor((secsLeft % 86400) / 3600);
    const minutes = Math.floor((secsLeft % 3600) / 60);
    const seconds = secsLeft % 60;

    const hms =
      String(hours).padStart(2, "0") + ":" +
      String(minutes).padStart(2, "0") + ":" +
      String(seconds).padStart(2, "0");

    if (countdownLabelEl) countdownLabelEl.textContent = labelText;
    if (timerEl) {
      if (days > 0) {
        timerEl.classList.add("has-days");
        timerEl.textContent = `${days} Hari · ${hms}`;
      } else {
        timerEl.classList.remove("has-days");
        timerEl.textContent = hms;
      }
    }

    if (banner) {
      if (!isUpcoming && !isOverdue && secsLeft <= 3600 && secsLeft > 0) {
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

async function completeActiveLoan() {
  const myActiveLoans = store.getCurrentUserLoans();
  if (myActiveLoans.length === 0) {
    renderPinjamanSaya();
    return;
  }

  const loan = myActiveLoans[0];
  const confirmBtn = document.getElementById("btnConfirmReturnLoan");
  const prevBtnText = confirmBtn ? confirmBtn.textContent : "Konfirmasi Pengembalian Barang";
  if (confirmBtn) {
    confirmBtn.disabled = true;
    confirmBtn.textContent = "Memproses Pengembalian...";
  }

  const isSupabaseRequest = Boolean(
    window.ManawiSupabase &&
    loan.id &&
    typeof loan.id === "string" &&
    loan.id.includes("-") &&
    loan.id.length > 20
  );

  // 1. Update status di tabel borrow_requests Supabase (status_pinjam: 'Selesai')
  if (isSupabaseRequest) {
    try {
      await window.ManawiSupabase.sbUpdateRequestStatus(loan.id, "Selesai");
    } catch (err) {
      console.error("Gagal mengupdate status pengembalian di Supabase:", err);
      if (confirmBtn) {
        confirmBtn.disabled = false;
        confirmBtn.textContent = prevBtnText;
      }
      alert("Gagal mengonfirmasi pengembalian barang ke server: " + (err && err.message ? err.message : "Terjadi kesalahan koneksi / izin database."));
      showToast("Gagal menyimpan pengembalian ke database.");
      return;
    }

    // 2. Setelah borrow_requests berhasil diupdate, kembalikan status ketersediaan barang di tabel items
    if (loan.itemId && typeof loan.itemId === "string" && loan.itemId.includes("-") && loan.itemId.length > 20) {
      await window.ManawiSupabase.sbToggleItemAvailability(loan.itemId, true);
    }
  }

  // 3. Perbarui state lokal secara sinkron hanya setelah update server sukses
  store.updateRequestStatus(loan.id, "Selesai");
  loan.remainingSeconds = 0;

  if (loan.itemId) {
    const itemObj = store.getItem(loan.itemId);
    if (itemObj) {
      itemObj.status = "Tersedia";
    }
  }
  store.save();

  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }

  const banner = document.getElementById("loanReminderBanner");
  if (banner) banner.style.display = "none";

  const waBtn = document.getElementById("loanOwnerWaBtn");
  if (waBtn) waBtn.style.display = "none";

  if (confirmBtn) {
    confirmBtn.disabled = false;
    confirmBtn.textContent = prevBtnText;
  }

  renderPinjamanSaya();
  renderPermintaanTable();
  renderKatalog();
  renderKelolaBarang();
  renderDetail();
  showToast("Pengembalian barang berhasil dikonfirmasi! Status tersimpan permanen.");

  if (window.ManawiSupabase) {
    await syncSupabaseData(true);
  }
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

  let finalImage = store.uploadedItemPhotoBase64 || SVG_ICONS.itemDefault;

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
window.setScheduleMode = setScheduleMode;
window.handleSlotDateChange = handleSlotDateChange;
window.handleFlexibleScheduleChange = handleFlexibleScheduleChange;
window.completeActiveLoan = completeActiveLoan;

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

  // Custom COD Location Dropdown Toggle
  const formCodSelectEl = document.getElementById("formCodLocation");
  if (formCodSelectEl) {
    formCodSelectEl.addEventListener("change", () => syncCustomCodInputVisibility(true));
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
