// src/services/follows.js
import { supabase } from "./supabase.js";

// --- (followUser dan unfollowUser biarkan apa adanya) ---
export async function followUser(userIdToFollow) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Anda harus login untuk follow!");
  }
  if (user.id === userIdToFollow) {
    throw new Error("Tidak bisa follow diri sendiri.");
  }
  const { data, error } = await supabase
    .from("follows")
    .insert([{ 
      follower_id: user.id, 
      following_id: userIdToFollow 
    }]);
  if (error) {
    console.error("Gagal follow:", error.message);
    throw error;
  }
  await supabase.from("notifications").insert([
    {
      recipient_id: userIdToFollow,
      actor_id: user.id,
      notification_type: 'new_follow'
    }
  ]);
  return data;
}
export async function unfollowUser(userIdToUnfollow) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    throw new Error("Harus login untuk unfollow.");
  }
  const { data, error } = await supabase
    .from("follows")
    .delete()
    .eq("follower_id", user.id)
    .eq("following_id", userIdToUnfollow);
  if (error) {
    console.error("Gagal unfollow:", error.message);
    throw error;
  }
  return data;
}

// --- (checkIfFollowing biarkan apa adanya) ---
export async function checkIfFollowing(userIdToFollow) {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const { data, error } = await supabase
    .from("follows")
    .select("created_at")
    .eq("follower_id", user.id)
    .eq("following_id", userIdToFollow)
    .limit(1);
  if (error) {
    console.error("Gagal cek status follow:", error);
    return false;
  }
  return data && data.length > 0;
}


// --- ⬇️ PERBAIKAN DI SINI ⬇️ ---

export async function getFollowersList(userId, page = 1, limit = 20) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, error } = await supabase
    .from("follows")
    .select("profile:users!follower_id(id, name, handle, avatar_url)")
    .eq("following_id", userId)
    // --- HAPUS FILTER .not() DARI SINI ---
    .range(from, to);

  if (error) {
    console.error("Gagal mengambil daftar followers:", error);
    return [];
  }
  return data.map(item => item.profile);
}

export async function getFollowingList(userId, page = 1, limit = 20) {
  const from = (page - 1) * limit;
  const to = from + limit - 1;

  const { data, error } = await supabase
    .from("follows")
    .select("profile:users!following_id(id, name, handle, avatar_url)")
    .eq("follower_id", userId)
    // --- HAPUS FILTER .not() DARI SINI ---
    .range(from, to);

  if (error) {
    console.error("Gagal mengambil daftar following:", error);
    return [];
  }
  return data.map(item => item.profile);
}
// --- ⬆️ SELESAI PERBAIKAN ⬆️ ---