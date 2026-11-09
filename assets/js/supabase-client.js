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

    // Fetch user profile from public.profiles
    const { data: profile, error } = await sb
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (profile) {
      return {
        id: session.user.id,
        email: session.user.email,
        name: profile.nama_lengkap,
        nim: profile.nim,
        prodi: profile.program_studi,
        rating: Number(profile.rating_kepercayaan) || 5.0,
        onTimeRate: `${profile.persentase_tepat_waktu}%`,
        avatar: profile.nama_lengkap.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase(),
        isLoggedIn: true
      };
    }

    // Fallback to user metadata if profile row isn't yet created
    const meta = session.user.user_metadata || {};
    const name = meta.full_name || meta.nama_lengkap || session.user.email.split('@')[0];
    return {
      id: session.user.id,
      email: session.user.email,
      name: name,
      nim: meta.nim || "230411100089",
      prodi: meta.program_studi || "Teknik Informatika",
      rating: 5.0,
      onTimeRate: "100%",
      avatar: name.split(' ').map(n=>n[0]).join('').substring(0, 2).toUpperCase(),
      isLoggedIn: true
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

async function sbUploadItemPhoto(file, userId) {
  if (!sb || !file) return null;
  try {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId || 'public'}/${Date.now()}_${Math.random().toString(36).substring(7)}.${fileExt}`;

    const { error: uploadError } = await sb.storage
      .from('item-images')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      console.warn("Storage upload to 'item-images' failed (bucket might need creation):", uploadError.message);
      return null;
    }

    const { data: { publicUrl } } = sb.storage
      .from('item-images')
      .getPublicUrl(filePath);

    return publicUrl;
  } catch (e) {
    console.warn("Storage upload exception:", e);
    return null;
  }
}

async function sbUploadKtmPhoto(file, userId) {
  if (!sb || !file) return null;
  try {
    const fileExt = file.name.split('.').pop();
    const filePath = `${userId || 'guest'}/ktm_${Date.now()}.${fileExt}`;

    const { error: uploadError } = await sb.storage
      .from('ktm-verification')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (uploadError) {
      console.warn("Storage upload to 'ktm-verification' failed:", uploadError.message);
      return null;
    }

    // Create signed URL valid for 2 hours
    const { data, error } = await sb.storage
      .from('ktm-verification')
      .createSignedUrl(filePath, 7200);

    return data ? data.signedUrl : filePath;
  } catch (e) {
    console.warn("Storage KTM upload exception:", e);
    return null;
  }
}

/**
 * ============================================================================
 * 3. ITEMS (Katalog & Inventaris Barang)
 * ============================================================================
 */

async function sbFetchItems() {
  if (!sb) return [];
  try {
    const { data, error } = await sb
      .from('items')
      .select(`
        *,
        profiles:owner_id (
          nama_lengkap,
          nim,
          program_studi,
          rating_kepercayaan
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn("Fetch items error from Supabase:", error.message);
      return [];
    }

    return (data || []).map(item => ({
      id: item.id,
      title: item.nama_barang,
      category: item.kategori,
      status: item.is_available ? "Tersedia" : "Tidak Tersedia",
      isFavorite: false,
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
    }));
  } catch (e) {
    console.warn("Exception fetching items from Supabase:", e);
    return [];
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
  if (itemData.owner_whatsapp || itemData.contact_whatsapp || itemData.kontak_pemilik) {
    insertPayload.kontak_pemilik = itemData.owner_whatsapp || itemData.contact_whatsapp || itemData.kontak_pemilik;
  }
  const { data, error } = await sb
    .from('items')
    .insert([insertPayload])
    .select();

  if (error) throw error;
  return data[0];
}

async function sbToggleItemAvailability(itemId, isAvailable) {
  if (!sb) return;
  const { error } = await sb
    .from('items')
    .update({ is_available: isAvailable, updated_at: new Date().toISOString() })
    .eq('id', itemId);

  if (error) console.warn("Failed to toggle item in Supabase:", error.message);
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
  if (!sb) return [];
  try {
    const { data, error } = await sb
      .from('borrow_requests')
      .select(`
        *,
        items:item_id (nama_barang),
        borrower:borrower_id (nama_lengkap, nim, program_studi, rating_kepercayaan, persentase_tepat_waktu)
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.warn("Fetch borrow requests error:", error.message);
      return [];
    }

    return (data || []).map(r => ({
      id: r.id,
      borrower: {
        name: r.borrower ? r.borrower.nama_lengkap : "Mahasiswa",
        nim: r.borrower ? r.borrower.nim : "-",
        prodi: r.borrower ? r.borrower.program_studi : "-",
        rating: r.borrower ? Number(r.borrower.rating_kepercayaan) : 5.0,
        onTimeRate: r.borrower ? `${r.borrower.persentase_tepat_waktu}%` : "100%"
      },
      itemTitle: r.items ? r.items.nama_barang : "Barang",
      itemId: r.item_id,
      timeDuration: `${r.jam_mulai.substring(0, 5)} - ${r.jam_selesai.substring(0, 5)}`,
      codLocation: r.lokasi_cod,
      ktmPhoto: r.foto_ktm_url,
      kontak_peminjam: r.kontak_peminjam || r.borrower_whatsapp || "",
      borrowerWa: r.kontak_peminjam || r.borrower_whatsapp || "",
      borrower_whatsapp: r.kontak_peminjam || r.borrower_whatsapp || "",
      status: r.status_pinjam
    }));
  } catch (e) {
    console.warn("Exception fetching requests:", e);
    return [];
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
  if (!sb) return;
  const { data, error } = await sb
    .from('borrow_requests')
    .update({ 
      status_pinjam: status,
      updated_at: new Date().toISOString()
    })
    .eq('id', requestId)
    .select();

  if (error) throw error;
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
  try {
    const updatePayload = {
      nama_lengkap: updates.nama_lengkap,
      nim: updates.nim,
      program_studi: updates.program_studi,
      updated_at: new Date().toISOString()
    };
    if (updates.no_whatsapp) {
      updatePayload.no_whatsapp = updates.no_whatsapp;
    }
    const { data, error } = await sb
      .from('profiles')
      .update(updatePayload)
      .eq('id', userId)
      .select();

    if (error) throw error;
    return data ? data[0] : null;
  } catch (e) {
    console.warn("updateUserProfile exception:", e);
    throw e;
  }
}

window.ManawiSupabase = {
  sb,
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
