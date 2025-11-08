// src/pages/Kategori.jsx
import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
// Pastikan semua impor ini memiliki ekstensi yang benar
import { getPosts, searchPosts } from '../services/posts.js'; 
import PostCard from '../components/post/PostCard.jsx';
import Loading from '../components/common/Loading.jsx';
import RightSidebarKategori from '../components/layout/RightSidebarKategori.jsx';
import CreatePostBox from '../components/post/CreatePostBox.jsx';

// --- Styled Components (Biarkan apa adanya) ---
const PageWrapper = styled.div`
  display: flex;
`;
const MainFeed = styled.div`
  flex: 1;
  max-width: 700px;
`;
const PageHeader = styled.h1`
  font-size: 2.5rem;
  margin-bottom: 2rem;
`;
const SubHeader = styled.h2`
  font-size: 1.5rem;
  font-weight: 600;
  margin-bottom: 1rem;
  border-top: 1px solid #eee;
  padding-top: 1.5rem;
`;
// ---

const Kategori = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuery, setActiveQuery] = useState('');

  // --- 1. BUAT FUNGSI FETCH TERPISAH ---
  // Kita pindahkan logika dari useEffect ke sini
  const fetchPosts = async () => {
    setLoading(true);
    let data;
    
    // Gunakan 'activeQuery' dari state secara langsung
    if (activeQuery) {
      data = await searchPosts(activeQuery);
    } else {
      data = await getPosts(1, 20);
    }
    
    setPosts(data);
    setLoading(false);
  };
  
  // --- 2. BUAT useEffect HANYA MEMANGGIL FUNGSI ITU ---
  useEffect(() => {
    // Panggil fetchPosts saat komponen dimuat
    // dan setiap kali 'activeQuery' berubah
    fetchPosts();
  }, [activeQuery]); 

  // --- 3. UBAH handlePostCreated ---
  const handlePostCreated = () => {
    if (activeQuery) {
      // Jika kita sedang mencari, reset pencarian
      // Ini akan memicu useEffect secara otomatis
      setActiveQuery(''); 
    } else {
      // Jika kita TIDAK sedang mencari (bug-nya di sini),
      // panggil fetchPosts() secara manual untuk refresh list
      fetchPosts();
    }
  };
  
  const handlePostDeleted = (deletedPostId) => {
    setPosts(currentPosts => 
      currentPosts.filter(post => post.id !== deletedPostId)
    );
  };

  const handleSearchSubmit = (query) => {
    setActiveQuery(query);
  };

  // --- (Sisa JSX biarkan apa adanya) ---
  return (
    <PageWrapper>
      <MainFeed>
        <PageHeader>Jelajahi Kategori</PageHeader>
        <p style={{marginTop: "-1.5rem", marginBottom: "2rem", fontSize: "1.1rem"}}>
          Temukan topik hangat yang sedang dibicarakan komunitas.
        </p>

        <CreatePostBox onPostCreated={handlePostCreated} />
        
        <SubHeader>
          {activeQuery ? `Hasil untuk "${activeQuery}"` : 'Postingan Terkini'}
        </SubHeader>
        
        {loading ? (
          <Loading />
        ) : posts.length > 0 ? (
          posts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              onDeleteSuccess={handlePostDeleted}
            />
          ))
        ) : (
          <p>Tidak ada postingan yang ditemukan.</p> 
        )}
      </MainFeed>
      
      <RightSidebarKategori onSearchSubmit={handleSearchSubmit} />
    </PageWrapper>
  );
};

export default Kategori;