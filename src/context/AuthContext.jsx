// src/context/AuthContext.jsx
import { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../services/supabase.js'; // <-- Tambahkan .js
import { getUserProfile } from '../services/auth.js'; // <-- Tambahkan .js

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = async (currentUser) => {
    if (currentUser) {
      setLoading(true);
      try {
        const profileData = await getUserProfile(currentUser.id);
        setProfile(profileData);
      } catch (err) {
        console.error("Gagal fetch profile di context:", err);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    } else {
      setProfile(null);
      setLoading(false);
    }
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      const currentUser = session?.user ?? null;
      setUser(currentUser);
      fetchProfile(currentUser); 
    });

    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        const currentUser = session?.user ?? null;
        setUser(currentUser);
        fetchProfile(currentUser); 
      }
    );

    return () => {
      authListener?.subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user);
    }
  };

  // --- 1. PINDAHKAN FUNGSI INI KE ATAS ---
  const updateLocalProfile = (newData) => {
    setProfile(prevProfile => ({
      ...prevProfile, // Ambil semua data profil lama
      ...newData      // Timpa dengan data baru (cth: { name, bio, avatar_url })
    }));
  };

  // --- 2. TAMBAHKAN 'updateLocalProfile' KE DALAM 'value' ---
  const value = {
    session,
    user,
    profile,
    refreshProfile, 
    updateLocalProfile, // <-- TAMBAHKAN DI SINI
  };


  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};