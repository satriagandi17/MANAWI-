/**
 * MANAWI — Supabase Client & Backend Integration Layer
 * Connects Frontend directly to Supabase Database, Auth, and Storage.
 */

const SUPABASE_URL = "https://etzzhaepxljntthzjswf.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV0enpoYWVweGxqbnR0aHpqc3dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM0NTY0NTcsImV4cCI6MjEwOTAzMjQ1N30.9xBeEOLLzQbwXP2fFFrg488pz7neN1tOsIfQxq822rY";

// Initialize Supabase Client
const sb = (typeof window !== "undefined" && window.supabase) 
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

window.sbClient = sb;

/**
 * ============================================================================
 * 1. AUTHENTICATION (Google SSO & Email/NIM Credentials)
 * ============================================================================
 */

async function sbGetCurrentUser() {
  if (!sb) return null;
  try {
    const { data: { session } } = await sb.auth.getSession();
    if (!session || !session.user) return null;

    const meta = session.user.user_metadata || {};
    const googleName = (meta.full_name || meta.name || meta.nama_lengkap || "").trim();

    // Fetch user profile from public.profiles
    const { data: profile, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .maybeSingle();

    if (profile) {
      const name = (profile.nama_lengkap || googleName || "").trim();
      const nim = (profile.nim || "").trim();
      const prodi = (profile.program_studi || "").trim();
      const whatsapp = (profile.no_whatsapp || "").trim();
      const isProfileComplete = Boolean(name && nim && prodi && whatsapp);
      const displayName = name || session.user.email.split('@')[0];

      return {
        id: session.user.id,
        email: session.user.email,
        name: displayName,
        nim: nim,
        prodi: prodi,
        whatsapp: whatsapp,
        rating: Number(profile.rating_kepercayaan) || 5.0,
        onTimeRate: `${profile.persentase_tepat_waktu ?? 100}%`,
        avatar: (displayName.split(' ').map(n => n[0]).join('').substring(0, 2) || "M").toUpperCase(),
        isLoggedIn: true,
        isProfileComplete: isProfileComplete
      };
    }

    // Fallback to user metadata if profile row isn't yet created (require completion if missing)
    const metaName = (meta.nama_lengkap || googleName || "").trim();
    const metaNim = (meta.nim || "").trim();
    const metaProdi = (meta.program_studi || "").trim();
    const metaWa = (meta.no_whatsapp || "").trim();
    const isProfileComplete = Boolean(metaName && metaNim && metaProdi && metaWa);
    const displayName = metaName || session.user.email.split('@')[0];

    return {
      id: session.user.id,
      email: session.user.email,
      name: displayName,
      nim: metaNim,
      prodi: metaProdi,
      whatsapp: metaWa,
      rating: 5.0,
      onTimeRate: "100%",
      avatar: (displayName.split(' ').map(n => n[0]).join('').substring(0, 2) || "M").toUpperCase(),
      isLoggedIn: true,
      isProfileComplete: isProfileComplete
    };
  } catch (err) {
    console.error("Error fetching current user:", err);
    return null;
  }
}

async function sbSignInWithGoogle() {
  if (!sb) throw new Error("Supabase client not initialized.");
  const redirectUrl = window.location.origin + window.location.pathname;
  const { data, error } = await sb.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: redirectUrl
    }
  });
  if (error) throw error;
  return data;
}

async function sbSignUp(email, password, namaLengkap, nim, prodi) {
  if (!sb) throw new Error("Supabase client not initialized.");
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: {
      data: {
        nama_lengkap: namaLengkap,
        nim: nim,
        program_studi: prodi
      }
    }
  });
  if (error) throw error;
  return data;
}

async function sbSignIn(email, password) {
  if (!sb) throw new Error("Supabase client not initialized.");
  const { data, error } = await sb.auth.signInWithPassword({
    email,
    password
  });
  if (error) throw error;
  return data;
}

async function sbSignOut() {
  if (!sb) return;
  await sb.auth.signOut();
}

/**
 * ============================================================================
 * 2. STORAGE (Item Images & KTM Verification)
 * ============================================================================
 */

/**
 * Helper: Kompresi dan ubah File gambar menjadi string Base64 Data URL (JPEG, max 800px width, quality 0.75)
 * Menggunakan HTML Canvas dan FileReader agar ukuran gambar ringan (~50-80KB) dan aman disimpan di LocalStorage / DB.
 */
function fileToCompressedDataUrl(file, maxWidth = 800, quality = 0.75) {
  return new Promise((resolve, reject) => {
    if (!file) {
      resolve("");
      return;
    }

    // Jika file SVG, FileReader langsung tanpa Canvas
    if (file.type && file.type === "image/svg+xml") {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(e);
      reader.readAsDataURL(file);
      return;
    }

    const reader = new FileReader();
    reader.onerror = (err) => reject(err);
    reader.onload = (readerEvent) => {
      const img = new Image();
      img.onerror = () => {
        // Fallback jika Image gagal decode
        resolve(readerEvent.target.result);
      };
      img.onload = () => {
        try {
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
          ctx.drawImage(img, 0, 0, width, height);

          // Hasilkan Base64 Data URL terkompresi
          const dataUrl = canvas.toDataURL("image/jpeg", quality);
          resolve(dataUrl);
        } catch (canvasErr) {
          console.warn("Canvas compression error, fallback to raw reader data:", canvasErr);
          resolve(readerEvent.target.result);
        }
      };
      img.src = readerEvent.target.result;
    };
    reader.readAsDataURL(file);
  });
}

window.fileToCompressedDataUrl = fileToCompressedDataUrl;

/**
 * Upload Foto Barang ke Supabase Storage 'item-images'
 * Menggunakan upsert: true dan mengambil publicUrl.
 * Jika upload gagal / offline / RLS: fallback ke Base64 terkompresi permanen (~50-80KB)
 */
async function sbUploadItemPhoto(file, userId) {
  if (!file) return null;
  const bucketName = 'item-images';

  // 1. Coba upload ke Supabase Storage terlebih dahulu
  if (sb) {
    try {
      const fileName = Date.now() + '-' + (file.name || 'item.jpg').replace(/[^a-zA-Z0-9.]/g, '_');
      const { data, error } = await sb.storage
        .from(bucketName)
        .upload(fileName, file, { upsert: true });

      if (!error && data) {
        const { data: urlData } = sb.storage
          .from(bucketName)
          .getPublicUrl(fileName);

        if (urlData && urlData.publicUrl) {
          console.log(`[Storage] Sukses upload foto barang ke ${bucketName}:`, urlData.publicUrl);
          return urlData.publicUrl;
        }
      } else {
        console.warn(`[Storage] Upload foto barang ke '${bucketName}' gagal:`, error ? error.message : "Tanpa respon");
      }
    } catch (e) {
      console.warn(`[Storage] Exception saat upload ke '${bucketName}':`, e);
    }
  }

  // 2. Fallback Permanen: Gunakan Base64 terkompresi (~50-80KB) - JANGAN gunakan URL.createObjectURL
  try {
    const base64Data = await fileToCompressedDataUrl(file, 800, 0.75);
    console.log("[Storage] Menggunakan fallback Base64 terkompresi untuk foto barang.");
    return base64Data;
  } catch (err) {
    console.error("Gagal membuat fallback foto barang:", err);
    return null;
  }
}

/**
 * Upload Foto KTM ke Supabase Storage 'ktm-verification'
 * Menggunakan upsert: true dan mengambil publicUrl.
 * Jika upload gagal / offline / RLS: fallback ke Base64 terkompresi permanen (~50-80KB)
 */
async function sbUploadKtmPhoto(file, userId) {
  if (!file) return null;
  const bucketName = 'ktm-verification';

  // 1. Coba upload ke Supabase Storage terlebih dahulu
  if (sb) {
    try {
      const fileName = Date.now() + '-' + (file.name || 'ktm.jpg').replace(/[^a-zA-Z0-9.]/g, '_');
      const { data, error } = await sb.storage
        .from(bucketName)
        .upload(fileName, file, { upsert: true });

      if (!error && data) {
        const { data: urlData } = sb.storage
          .from(bucketName)
          .getPublicUrl(fileName);

        if (urlData && urlData.publicUrl) {
          console.log(`[Storage] Sukses upload foto KTM ke ${bucketName}:`, urlData.publicUrl);
          return urlData.publicUrl;
        }
      } else {
        console.warn(`[Storage] Upload foto KTM ke '${bucketName}' gagal:`, error ? error.message : "Tanpa respon");
      }
    } catch (e) {
      console.warn(`[Storage] Exception saat upload ke '${bucketName}':`, e);
    }
  }

  // 2. Fallback Permanen: Gunakan Base64 terkompresi (~50-80KB) - JANGAN gunakan URL.createObjectURL
  try {
    const base64Data = await fileToCompressedDataUrl(file, 800, 0.75);
    console.log("[Storage] Menggunakan fallback Base64 terkompresi untuk foto KTM.");
    return base64Data;
  } catch (err) {
    console.error("Gagal membuat fallback foto KTM:", err);
    return null;
  }
}

/**
 * ============================================================================
 * 3. ITEMS (Katalog & Inventaris Barang)
 * ============================================================================
 */

async function sbFetchItems() {
  if (!sb) return null;
  try {
    let { data, error } = await sb
      .from('items')
      .select(`
        *,
        profiles:owner_id (
          nama_lengkap,
          nim,
          program_studi,
          no_whatsapp,
          rating_kepercayaan
        )
      `)
      .order('created_at', { ascending: false });

    // Fallback query without join if profiles RLS restricts joined read
    if (error) {
      console.warn("Fetch items with profile join notice:", error.message);
      const fallbackRes = await sb
        .from('items')
        .select('*')
        .order('created_at', { ascending: false });
      if (fallbackRes.error) {
        console.warn("Fetch items error from Supabase:", fallbackRes.error.message);
        return null;
      }
      data = fallbackRes.data;
    }

    return (data || []).map(item => {
      const rawDesc = item.deskripsi_kondisi || "";
      const condMatch = rawDesc.match(/^\[Kondisi:\s*([^\]]+)\]\s*/i);
      const condition = condMatch ? condMatch[1].trim() : "Baik";
      const cleanDesc = condMatch ? rawDesc.replace(condMatch[0], "").trim() : rawDesc;

      return {
        id: item.id,
        owner_id: item.owner_id,
        owner_whatsapp: item.profiles ? (item.profiles.no_whatsapp || "") : "",
        title: item.nama_barang,
        category: item.kategori,
        condition: condition,
        status: item.is_available ? "Tersedia" : "Tidak Tersedia",
        isFavorite: false,
        owner: {
          id: item.owner_id,
          name: item.profiles ? item.profiles.nama_lengkap : "Mahasiswa",
          nim: item.profiles ? item.profiles.nim : "-",
          prodi: item.profiles ? item.profiles.program_studi : "-",
          whatsapp: item.profiles ? (item.profiles.no_whatsapp || "") : ""
        },
        image: item.foto_barang_url,
        description: cleanDesc,
        locationDefault: item.lokasi_default || "Gedung Kuliah Bersama (GKB)",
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
    });
  } catch (e) {
    console.warn("Exception fetching items from Supabase:", e);
    return null;
  }
}

async function sbInsertItem(itemData, ownerId) {
  if (!sb) throw new Error("Supabase client not initialized.");
  const insertPayload = {
    owner_id: ownerId,
    nama_barang: itemData.nama_barang,
    kategori: itemData.kategori,
    deskripsi_kondisi: itemData.deskripsi_kondisi,
    foto_barang_url: itemData.foto_barang_url,
    is_available: true,
    lokasi_default: itemData.lokasi_default || 'Gedung Kuliah Bersama (GKB)'
  };
  const { data, error } = await sb
    .from('items')
    .insert([insertPayload])
    .select();

  if (error) throw error;
  return data[0];
}

async function sbToggleItemAvailability(itemId, isAvailable) {
  if (!sb || !itemId) return { ok: false, error: null };
  try {
    const { data, error } = await sb
      .from('items')
      .update({ is_available: isAvailable, updated_at: new Date().toISOString() })
      .eq('id', itemId)
      .select();

    if (error) {
      console.warn("Failed to toggle item in Supabase:", error.message);
      return { ok: false, error };
    }
    return { ok: true, data };
  } catch (err) {
    console.warn("Exception toggling item availability:", err);
    return { ok: false, error: err };
  }
}

async function sbDeleteItem(itemId) {
  if (!sb) return false;
  try {
    const { error } = await sb
      .from('items')
      .delete()
      .eq('id', itemId);

    if (error) {
      console.warn("Failed to delete item from Supabase:", error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.warn("Supabase delete item error:", err);
    return false;
  }
}

/**
 * ============================================================================
 * 4. BORROW REQUESTS (Pengajuan & Persetujuan Pinjaman)
 * ============================================================================
 */

async function sbFetchBorrowRequests() {
  if (!sb) return null;
  try {
    let { data, error } = await sb
      .from('borrow_requests')
      .select(`
        *,
        items:item_id (
          nama_barang,
          owner_id,
          profiles:owner_id (nama_lengkap, nim, no_whatsapp)
        ),
        borrower:borrower_id (nama_lengkap, nim, program_studi, rating_kepercayaan, persentase_tepat_waktu)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn("Fetch borrow requests join notice:", error.message);
      const fallback = await sb
        .from('borrow_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (fallback.error) {
        console.warn("Fetch borrow requests error:", fallback.error.message);
        return null;
      }
      data = fallback.data;
    }

    return (data || []).map(r => {
      const ownerProfile = r.items && r.items.profiles ? r.items.profiles : null;
      const rawLoc = r.lokasi_cod || "";
      const returnMatch = rawLoc.match(/\s*\[Kembali:\s*(\d{4}-\d{2}-\d{2})\]\s*/i);
      const cleanCodLocation = returnMatch ? rawLoc.replace(returnMatch[0], " ").trim() : rawLoc;
      const startDate = r.tanggal_pinjam || null;
      const endDate = returnMatch ? returnMatch[1] : startDate;
      const startTime = (r.jam_mulai || '09:00').substring(0, 5);
      const endTime = (r.jam_selesai || '10:00').substring(0, 5);

      let timeDuration = `${startTime} - ${endTime}`;
      if (startDate && endDate) {
        const formatShortId = (iso) => {
          const parts = iso.split('-').map(Number);
          if (parts.length !== 3) return iso;
          const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
          return `${parts[2]} ${months[(parts[1] - 1)] || ''}`;
        };
        const sDt = new Date(`${startDate}T${startTime}:00`);
        const eDt = new Date(`${endDate}T${endTime}:00`);
        const diffMins = (!isNaN(sDt) && !isNaN(eDt) && eDt > sDt) ? Math.round((eDt - sDt) / 60000) : 0;
        const dDays = Math.floor(diffMins / 1440);
        const dHours = Math.floor((diffMins % 1440) / 60);
        const dMins = diffMins % 60;
        const durParts = [];
        if (dDays > 0) durParts.push(`${dDays} Hari`);
        if (dHours > 0) durParts.push(`${dHours} Jam`);
        if (dMins > 0 && dDays === 0) durParts.push(`${dMins} Menit`);
        const durLabel = durParts.length ? durParts.join(' ') : '';

        if (endDate !== startDate) {
          timeDuration = `${formatShortId(startDate)} (${startTime}) - ${formatShortId(endDate)} (${endTime})${durLabel ? ` • ${durLabel}` : ''}`;
        } else {
          timeDuration = `${formatShortId(startDate)} • ${startTime} - ${endTime}${durLabel ? ` (${durLabel})` : ''}`;
        }
      }

      return {
        id: r.id,
        borrower: {
          id: r.borrower_id,
          name: r.borrower ? r.borrower.nama_lengkap : "Mahasiswa",
          nim: r.borrower ? r.borrower.nim : "-",
          prodi: r.borrower ? r.borrower.program_studi : "-",
          rating: r.borrower ? Number(r.borrower.rating_kepercayaan) : 5.0,
          onTimeRate: r.borrower ? `${r.borrower.persentase_tepat_waktu}%` : "100%"
        },
        itemTitle: r.items ? r.items.nama_barang : "Barang",
        itemId: r.item_id,
        ownerId: r.items ? r.items.owner_id : null,
        ownerNim: ownerProfile ? ownerProfile.nim : null,
        ownerName: ownerProfile ? ownerProfile.nama_lengkap : "Pemilik",
        ownerWa: ownerProfile ? (ownerProfile.no_whatsapp || "") : "",
        owner_whatsapp: ownerProfile ? (ownerProfile.no_whatsapp || "") : "",
        startDate: startDate,
        endDate: endDate,
        startTime: startTime,
        endTime: endTime,
        timeDuration: timeDuration,
        codLocation: cleanCodLocation,
        ktmPhoto: r.foto_ktm_url || r.ktm_url || r.ktm_image,
        ktm_url: r.foto_ktm_url || r.ktm_url || r.ktm_image,
        ktm_image: r.foto_ktm_url || r.ktm_url || r.ktm_image,
        foto_ktm_url: r.foto_ktm_url || r.ktm_url || r.ktm_image,
        kontak_peminjam: r.kontak_peminjam || r.borrower_whatsapp || "",
        borrowerWa: r.kontak_peminjam || r.borrower_whatsapp || "",
        borrower_whatsapp: r.kontak_peminjam || r.borrower_whatsapp || "",
        status: r.status_pinjam
      };
    });
  } catch (e) {
    console.warn("Exception fetching requests:", e);
    return null;
  }
}

async function sbCreateBorrowRequest(reqData) {
  if (!sb) throw new Error("Supabase client not initialized.");
  const { data, error } = await sb
    .from('borrow_requests')
    .insert([reqData])
    .select();

  if (error) throw error;
  return data[0];
}

async function sbUpdateRequestStatus(requestId, status) {
  if (!sb) throw new Error("Supabase client not initialized.");
  const { data, error } = await sb
    .from('borrow_requests')
    .update({ 
      status_pinjam: status,
      updated_at: new Date().toISOString()
    })
    .eq('id', requestId)
    .select();

  if (error) throw error;
  if (!data || data.length === 0) {
    throw new Error("Status pinjaman tidak berubah di server (periksa izin RLS UPDATE pada tabel borrow_requests).");
  }
  return data;
}

/**
 * ============================================================================
 * 5. FAVORITES (Barang Favorit Pengguna)
 * ============================================================================
 */

async function getFavoriteItemIds(userId) {
  if (!sb || !userId) return [];
  try {
    const { data, error } = await sb
      .from('favorite_items')
      .select('item_id')
      .eq('user_id', userId);

    if (error) {
      console.warn("getFavoriteItemIds notice:", error.message);
      return [];
    }
    return (data || []).map(r => r.item_id);
  } catch (e) {
    console.warn("getFavoriteItemIds exception:", e);
    return [];
  }
}

async function toggleFavoriteItem(itemId, userId) {
  if (!sb || !userId || !itemId) return { isFavorited: false };
  try {
    // Check if already in favorite_items
    const { data: existing, error: checkError } = await sb
      .from('favorite_items')
      .select('id')
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .maybeSingle();

    if (existing) {
      // Delete favorite
      const { error: delError } = await sb
        .from('favorite_items')
        .delete()
        .eq('user_id', userId)
        .eq('item_id', itemId);

      if (delError) throw delError;
      return { isFavorited: false };
    } else {
      // Insert favorite
      const { error: insError } = await sb
        .from('favorite_items')
        .insert([{ user_id: userId, item_id: itemId }]);

      if (insError) throw insError;
      return { isFavorited: true };
    }
  } catch (e) {
    console.warn("toggleFavoriteItem notice:", e.message);
    throw e;
  }
}

async function fetchFavoriteItemsList(userId) {
  if (!sb || !userId) return [];
  try {
    const { data, error } = await sb
      .from('favorite_items')
      .select(`
        item_id,
        items:item_id (
          id,
          nama_barang,
          kategori,
          deskripsi_kondisi,
          foto_barang_url,
          is_available,
          lokasi_default,
          profiles:owner_id (
            nama_lengkap,
            nim,
            program_studi,
            rating_kepercayaan
          )
        )
      `)
      .eq('user_id', userId);

    if (error) {
      console.warn("fetchFavoriteItemsList notice:", error.message);
      return [];
    }

    return (data || [])
      .filter(r => r.items)
      .map(r => {
        const item = r.items;
        return {
          id: item.id,
          title: item.nama_barang,
          category: item.kategori,
          status: item.is_available ? "Tersedia" : "Tidak Tersedia",
          isFavorite: true,
          owner: {
            name: item.profiles ? item.profiles.nama_lengkap : "Mahasiswa",
            nim: item.profiles ? item.profiles.nim : "-",
            prodi: item.profiles ? item.profiles.program_studi : "-",
            rating: item.profiles ? Number(item.profiles.rating_kepercayaan) : 5.0,
            reviews: 12
          },
          image: item.foto_barang_url,
          description: item.deskripsi_kondisi,
          locationDefault: item.lokasi_default || "Gedung Kuliah Bersama (GKB)",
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
      });
  } catch (e) {
    console.warn("fetchFavoriteItemsList exception:", e);
    return [];
  }
}

/**
 * ============================================================================
 * 6. USER INVENTORY & PROFILE FETCHING
 * ============================================================================
 */

async function fetchUserInventory(userId) {
  if (!sb || !userId) return [];
  try {
    const { data, error } = await sb
      .from('items')
      .select('*')
      .eq('owner_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn("fetchUserInventory notice:", error.message);
      return [];
    }

    return (data || []).map(item => ({
      id: item.id,
      title: item.nama_barang,
      category: item.kategori,
      status: item.is_available ? "Tersedia" : "Tidak Tersedia",
      image: item.foto_barang_url,
      description: item.deskripsi_kondisi,
      locationDefault: item.lokasi_default
    }));
  } catch (e) {
    console.warn("fetchUserInventory exception:", e);
    return [];
  }
}

async function fetchUserProfile(userId) {
  if (!sb || !userId) return null;
  try {
    const { data, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) {
      console.warn("fetchUserProfile notice:", error.message);
      return null;
    }
    return data;
  } catch (e) {
    console.warn("fetchUserProfile exception:", e);
    return null;
  }
}

async function updateUserProfile(userId, updates) {
  if (!sb || !userId) return null;

  // 1. Selalu simpan ke Supabase Auth user_metadata lebih dulu (selalu berhasil untuk user yang login)
  const { error: authMetaError } = await sb.auth.updateUser({
    data: {
      nama_lengkap: updates.nama_lengkap,
      nim: updates.nim,
      program_studi: updates.program_studi,
      no_whatsapp: updates.no_whatsapp || ""
    }
  });
  if (authMetaError) {
    console.warn("Auth metadata update notice:", authMetaError.message);
  }

  // 2. Sinkronkan ke tabel public.profiles (cek apakah baris sudah ada agar UPDATE tidak memicu INSERT RLS)
  try {
    const profileFields = {
      nama_lengkap: updates.nama_lengkap,
      nim: updates.nim,
      program_studi: updates.program_studi,
      updated_at: new Date().toISOString()
    };
    if (updates.no_whatsapp) {
      profileFields.no_whatsapp = updates.no_whatsapp;
    }

    const { data: existing } = await sb
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (existing) {
      const { data, error } = await sb
        .from('profiles')
        .update(profileFields)
        .eq('id', userId)
        .select();

      if (error) {
        if (error.code === '42501' || (error.message && error.message.toLowerCase().includes('row-level security'))) {
          console.warn("Profiles UPDATE RLS notice:", error.message);
          return { metadataOnly: true, rlsError: error.message };
        }
        throw error;
      }
      return data ? data[0] : null;
    } else {
      const { data, error } = await sb
        .from('profiles')
        .insert([{ id: userId, ...profileFields }])
        .select();

      if (error) {
        if (error.code === '42501' || (error.message && error.message.toLowerCase().includes('row-level security'))) {
          console.warn("Profiles INSERT RLS notice (perlu policy INSERT di Supabase):", error.message);
          return { metadataOnly: true, rlsError: error.message };
        }
        throw error;
      }
      return data ? data[0] : null;
    }
  } catch (e) {
    console.warn("updateUserProfile exception:", e);
    throw e;
  }
}

window.ManawiSupabase = {
  sb,
  fileToCompressedDataUrl,
  sbGetCurrentUser,
  sbSignInWithGoogle,
  sbSignUp,
  sbSignIn,
  sbSignOut,
  sbUploadItemPhoto,
  sbUploadKtmPhoto,
  sbFetchItems,
  sbInsertItem,
  sbToggleItemAvailability,
  sbDeleteItem,
  sbFetchBorrowRequests,
  sbCreateBorrowRequest,
  sbUpdateRequestStatus,
  getFavoriteItemIds,
  toggleFavoriteItem,
  fetchFavoriteItemsList,
  fetchUserInventory,
  fetchUserProfile,
  updateUserProfile
};
