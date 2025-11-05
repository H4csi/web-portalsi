<script setup>
import { Swiper, SwiperSlide } from "swiper/vue";
import { Navigation, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import { useFetch, useRouter } from '#app'; 

// --- 1. LOGIKA API & STATE UTAMA ---
const BASE_URL = 'https://api-new.portalsi.com/api';
const authToken = useCookie('authToken');
const router = useRouter();

// Data feed utama
const posts = ref([]);
const storiesFeed = ref([]);
const suggestions = ref([]);
const user = ref(null); // PENTING: Untuk mengecek komentar milik siapa

// Status loading utama
const postsPending = ref(true);
const storiesPending = ref(true);
const suggestionsPending = ref(true);
const userPending = ref(true);
const fetchError = ref(null);

// --- 2. LOGIKA MODAL (GLOBAL STATES) ---
const showCommentModal = ref(false);
const selectedPost = ref(null);
const modalComments = ref([]);
const modalCommentInput = ref('');
const modalLoading = ref(false);
const modalError = ref(null);
const isMuted = ref(true); // Status mute global
const isModalVideoPaused = ref(false); // Status play/pause video modal

// --- LOGIKA MODAL LOGOUT ---
const showLogoutModal = ref(false);

// ==========================================================
// --- 2B. LOGIKA: STATE UNTUK FITUR KOMENTAR ---
// ==========================================================
const replyingToComment = ref(null); 
const commentReplyInput = ref(''); 
const editingComment = ref(null); 
const commentEditInput = ref(''); 

// ==========================================================
// --- 3. FUNGSI INTI MODAL KOMENTAR (LENGKAP) ---
// ==========================================================

// --- Fungsi Helper untuk Refresh Komentar (SETELAH POST/EDIT/DELETE) ---
const _refreshComments = async () => {
  if (!selectedPost.value) return;
  const postId = selectedPost.value.post_id;
  const cacheBuster = `cb=${Date.now()}`;
  try {
    const { data: commentsData, error: commentsError } = await useFetch(
      `${BASE_URL}/posts/${postId}/comments?${cacheBuster}`, 
      { headers: { 'Authorization': `Bearer ${authToken.value}` }, initialCache: false }
    );
    if (commentsError.value) throw commentsError.value;
    modalComments.value = (commentsData.value && Array.isArray(commentsData.value.comments)) ? commentsData.value.comments : [];

    const { data: postData, error: postError } = await useFetch(
      `${BASE_URL}/posts/${postId}?${cacheBuster}`, 
      { headers: { 'Authorization': `Bearer ${authToken.value}` }, initialCache: false }
    );
    if (postError.value) throw postError.value;

    if (postData.value) {
      selectedPost.value = postData.value;
      const feedPost = posts.value.find(p => p.post_id === postId);
      if (feedPost) Object.assign(feedPost, postData.value);
    }
  } catch (err) {
    console.error("Gagal me-refresh komentar:", err);
    modalError.value = "Gagal me-refresh komentar.";
  }
};


// Fungsi Buka Modal Komentar
const openCommentModal = async (postItem) => {
  if (!postItem) return;
  selectedPost.value = postItem;
  showCommentModal.value = true;
  modalLoading.value = true;
  modalError.value = null;
  modalComments.value = [];
  isModalVideoPaused.value = false;
  replyingToComment.value = null;
  editingComment.value = null;
  commentReplyInput.value = '';
  commentEditInput.value = '';
  document.querySelectorAll('video:not([paused])').forEach(video => video.pause());
  try {
    await _refreshComments();
  } catch (err) {
    modalError.value = err.message || "Gagal memuat komentar.";
  } finally {
    modalLoading.value = false;
  }
};

// Fungsi Tutup Modal Komentar
const closeCommentModal = () => {
  showCommentModal.value = false;
  selectedPost.value = null;
  modalCommentInput.value = '';
  modalComments.value = [];
  replyingToComment.value = null;
  editingComment.value = null;
};

// ==========================================================
// --- 4. FUNGSI: LIKE, UNLIKE, REPLY, EDIT, DELETE ---
// ==========================================================

const postComment = async () => {
  const content = modalCommentInput.value.trim();
  if (!content || !selectedPost.value) return;
  const postId = selectedPost.value.post_id;
  const POST_COMMENT_URL = `${BASE_URL}/posts/${postId}/comments`;
  try {
    modalCommentInput.value = '';
    const { error: postError } = await useFetch(POST_COMMENT_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' },
      body: { content: content } 
    });
    if (postError.value) throw postError.value;
    await _refreshComments();
  } catch (err) {
    alert('Gagal mengirim komentar: ' + (err.message || err));
    modalCommentInput.value = content;
  }
};

const submitReply = async (parentComment) => {
  const content = commentReplyInput.value.trim();
  if (!content || !parentComment) return;
  const postId = selectedPost.value.post_id;
  const POST_COMMENT_URL = `${BASE_URL}/posts/${postId}/comments`;
  try {
    commentReplyInput.value = '';
    replyingToComment.value = null;
    const { error: postError } = await useFetch(POST_COMMENT_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' },
      body: { content: content, parent_comment_id: parentComment.comment_id }
    });
    if (postError.value) throw postError.value;
    await _refreshComments();
  } catch (err) {
    alert('Gagal mengirim balasan: ' + (err.message || err));
    replyingToComment.value = parentComment; 
    commentReplyInput.value = content;
  }
};

const submitEditComment = async () => {
  const content = commentEditInput.value.trim();
  if (!content || !editingComment.value) return;
  const commentId = editingComment.value.comment_id;
  const UPDATE_COMMENT_URL = `${BASE_URL}/comments/${commentId}`;
  try {
    const { error } = await useFetch(UPDATE_COMMENT_URL, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' },
      body: { content: content }
    });
    if (error.value) throw error.value;
    editingComment.value.content = content;
    editingComment.value = null;
    commentEditInput.value = '';
  } catch (err) {
    alert('Gagal mengupdate komentar: ' + (err.message || err));
  }
};

const deleteComment = async (comment) => {
  if (!comment || !confirm(`Apakah Anda yakin ingin menghapus komentar ini?\n\n"${comment.content}"`)) return;
  const DELETE_COMMENT_URL = `${BASE_URL}/comments/${comment.comment_id}`;
  try {
    const { error } = await useFetch(DELETE_COMMENT_URL, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken.value}` }
    });
    if (error.value) throw error.value;
    await _refreshComments();
  } catch (err) {
    alert('Gagal menghapus komentar: ' + (err.message || err));
  }
};

const toggleCommentLike = async (comment) => {
  if (!comment) return;
  const LIKE_URL = `${BASE_URL}/comments/${comment.comment_id}/like`;
  const originalLiked = comment.is_liked;
  const originalCount = comment.likes_count;
  comment.is_liked = !comment.is_liked;
  comment.is_liked ? comment.likes_count++ : comment.likes_count--;

  try {
    const method = originalLiked ? 'DELETE' : 'POST';
    const { error } = await useFetch(LIKE_URL, { 
      method: method, 
      headers: { 'Authorization': `Bearer ${authToken.value}` } 
    });
    if (error.value) throw error.value;
  } catch (err) {
    console.error("Gagal like/unlike:", err);
    comment.is_liked = originalLiked;
    comment.likes_count = originalCount;
  }
};

const startReply = (comment) => {
  editingComment.value = null;
  replyingToComment.value = comment;
  commentReplyInput.value = '';
  nextTick(() => document.getElementById(`reply-input-${comment.comment_id}`)?.focus());
};
const cancelReply = () => {
  replyingToComment.value = null;
  commentReplyInput.value = '';
};
const startEdit = (comment) => {
  replyingToComment.value = null;
  editingComment.value = comment;
  commentEditInput.value = comment.content;
  nextTick(() => document.getElementById(`edit-input-${comment.comment_id}`)?.focus());
};
const cancelEdit = () => {
  editingComment.value = null;
  commentEditInput.value = '';
};


// ==========================================================
// --- 5. LOGIKA FEED & LAIN-LAIN (UNLIMITED SCROLL DIPERBAIKI) ---
// ==========================================================

const isLoadingMore = ref(false);
const bottomTrigger = ref(null); 
// --- FIX: KEMBALIKAN LOGIKA ASLI ANDA ---
const postsCurrentPage = ref(1); 
const postsHasMore = ref(true); 

// --- FUNGSI FETCH POSTS (KODE ASLI ANDA YANG SUDAH BENAR) ---
const fetchPosts = async () => {
  if (!postsHasMore.value || isLoadingMore.value) return;
  isLoadingMore.value = true;
  if (posts.value.length === 0) {
     postsPending.value = true;
  }
  const URL = `${BASE_URL}/posts?page=${postsCurrentPage.value}`;
  
  try {
    const { data, error } = await useFetch(URL, { 
      headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' } 
    });

    if (error.value) throw error.value; 

    if (data.value && Array.isArray(data.value.feed)) {
      if (data.value.feed.length > 0) {
        
        // --- UPDATE: Tambahkan 'is_following' ke data user di post ---
        const newPosts = data.value.feed.map(post => {
          if (post.user) {
            // Pastikan 'is_following' ada, default ke false jika null/undefined
            post.user.is_following = post.user.is_following || false;
          }
          return post;
        });
        posts.value.push(...newPosts); 
        // --- AKHIR UPDATE ---
        
        postsCurrentPage.value++; 
        if (!data.value.next_page_url) {
          postsHasMore.value = false;
        }
      } else {
        postsHasMore.value = false;
      }
    } else {
      postsHasMore.value = false;
    }
  } catch (err) { 
    fetchError.value = err; 
    throw err; 
  } finally { 
    postsPending.value = false;
    isLoadingMore.value = false; 
  }
};


const fetchStoriesAndSuggestions = async () => {
  if (!authToken.value) { storiesPending.value = false; suggestionsPending.value = false; return; }
  storiesPending.value = true; suggestionsPending.value = true;
  try {
    const { data, error } = await useFetch(`${BASE_URL}/stories/feed`, { headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' } });
    if (error.value) throw error.value;
    if (data.value) {
      
      // --- UPDATE: Tambahkan 'is_following' ke suggestions ---
      if (Array.isArray(data.value.suggestions)) { 
        suggestions.value = data.value.suggestions.map(s => ({
          ...s,
          is_following: s.is_following || false // Pastikan properti ini ada
        }));
      }
      // --- AKHIR UPDATE ---
      
      if (Array.isArray(data.value.stories)) { 
        storiesFeed.value = data.value.stories; 
      } else {
        storiesFeed.value = [];
      }
    }
  } catch (err) { 
    fetchError.value = err; 
    throw err; 
  } finally { 
    storiesPending.value = false; 
    suggestionsPending.value = false; 
  }
};

const fetchCurrentUser = async () => {
  if (!authToken.value) return;
  userPending.value = true;
  try {
    const { data, error } = await useFetch(`${BASE_URL}/user`, { headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' } });
    if (error.value) throw error.value;
    user.value = data.value;
  } catch (err) { 
    fetchError.value = err; 
    throw err; 
  } finally { 
    userPending.value = false; 
  }
};

const postHeartAnimation = ref({}); 

const handleLike = async (post) => {
  if (!post) return;
  const targetPost = posts.value.find(p => p.post_id === post.post_id) || selectedPost.value;
  if (!targetPost) return;
  const oldLikedState = targetPost.is_liked;
  const oldLikesCount = targetPost.likes_count;
  targetPost.is_liked = !targetPost.is_liked;
  targetPost.is_liked ? targetPost.likes_count++ : targetPost.likes_count--;
  if (targetPost.is_liked) {
    postHeartAnimation.value[post.post_id] = true;
    setTimeout(() => { postHeartAnimation.value[post.post_id] = false; }, 1000);
  }
  try {
    const { error } = await useFetch(`${BASE_URL}/posts/${post.post_id}/like`, { method: 'POST', headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' } });
    if (error.value) { 
      targetPost.is_liked = oldLikedState; 
      targetPost.likes_count = oldLikesCount; 
    }
  } catch (err) { 
    targetPost.is_liked = oldLikedState; 
    targetPost.likes_count = oldLikesCount; 
  }
};

// --- BARU: FUNGSI UNTUK FOLLOW / UNFOLLOW ---
// (Ini akan menangani tombol di Post dan di Suggestions)
const handleFollow = async (userToToggle) => {
  if (!userToToggle || !user.value || userToToggle.user_id === user.value.user_id) {
    // Jangan follow diri sendiri
    return;
  }

  const originalFollowing = userToToggle.is_following;
  const userId = userToToggle.user_id;

  // Optimistic update: Langsung ubah UI di semua tempat
  
  // 1. Update di suggestions
  const sugUser = suggestions.value.find(s => s.user_id === userId);
  if (sugUser) sugUser.is_following = !originalFollowing;

  // 2. Update di semua post
  posts.value.forEach(post => {
    if (post.user && post.user.user_id === userId) {
      post.user.is_following = !originalFollowing;
    }
  });
  
  // Panggil API
  try {
    const method = originalFollowing ? 'DELETE' : 'POST';
    const endpoint = originalFollowing ? 'unfollow' : 'follow';
    
    const { error } = await useFetch(`${BASE_URL}/${endpoint}/${userId}`, { 
      method: method, 
      headers: { 'Authorization': `Bearer ${authToken.value}` } 
    });
    if (error.value) throw error.value; // Jika error, lempar ke catch

  } catch (e) {
    console.error("Gagal follow/unfollow:", e);
    // Rollback jika API gagal: kembalikan ke status asli
    if (sugUser) sugUser.is_following = originalFollowing;
    posts.value.forEach(post => {
      if (post.user && post.user.user_id === userId) {
        post.user.is_following = originalFollowing;
      }
    });
    alert('Gagal melakukan aksi: ' + (e.message || e));
  }
};


const vAutoplayVideo = {
  mounted: (el) => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && el.dataset.manualPause !== 'true') el.play();
      else el.pause();
    }, { root: null, threshold: 0.5 });
    observer.observe(el);
    el._observer = observer;
  },
  unmounted: (el) => { if (el._observer) el._observer.disconnect(); }
};

const toggleVideoPlayFeed = (event) => {
  const video = event.target;
  if (video.paused) { video.play(); video.dataset.manualPause = 'false'; } 
  else { video.pause(); video.dataset.manualPause = 'true'; }
};

const vAutoplayMusic = {
  mounted: (el, binding) => {
    const audioUrl = binding.value;
    if (!audioUrl) return;
    const audioPlayer = new Audio(audioUrl);
    audioPlayer.loop = true;
    audioPlayer.muted = isMuted.value;
    const observer = new IntersectionObserver((entries) => {
      try {
        if (entries[0].isIntersecting) audioPlayer.play();
        else { audioPlayer.pause(); audioPlayer.currentTime = 0; }
      } catch (e) {}
    }, { root: null, threshold: 0.5 });
    observer.observe(el);
    el._observer = observer;
    el._audioPlayer = audioPlayer;
    el._watchStopHandle = watch(isMuted, (newVal) => { if (audioPlayer) audioPlayer.muted = newVal; });
  },
  unmounted: (el) => {
    if (el._observer) el._observer.disconnect();
    if (el._audioPlayer) { el._audioPlayer.pause(); el._audioPlayer = null; }
    if (el._watchStopHandle) el._watchStopHandle();
  }
};

const toggleModalVideoPlay = (event) => {
  const video = event.target;
  if (video && video.tagName === 'VIDEO') {
    if (video.paused) {
      video.play();
      isModalVideoPaused.value = false;
    } else {
      video.pause();
      isModalVideoPaused.value = true;
    }
  }
};

const handleModalDoubleClick = (event) => {
  handleLike(selectedPost.value);
};

const handleLogout = async () => {
  showLogoutModal.value = true;
};

const handleLogoutConfirmed = async () => {
  showLogoutModal.value = false; 
  try {
    await useFetch(`${BASE_URL}/logout`, { 
      method: 'POST', 
      headers: { 'Authorization': `Bearer ${authToken.value}` } 
    });
  } catch (e) {
    console.error("Logout API failed, proceeding with local logout:", e);
  } finally {
    authToken.value = null; 
    router.push('/');
  }
};


// --- 5. LOGIKA INTERAKSI & UTILS ---

const toggleSave = () => { /* Dummy for now */ };
// --- HAPUS DUMMY ---
// const alreadyFollow = ref(false);
// const Follow = () => { alreadyFollow.value = true; };

const expandedCaptions = ref({});
const captionLimit = 120;
const toggleCaption = (postId) => { expandedCaptions.value[postId] = !expandedCaptions.value[postId]; };

const modules = [Pagination, Navigation];
const storySwiper = ref(null);
const onStorySwiper = (swiper) => { storySwiper.value = swiper; };
const storyNext = () => storySwiper.value?.slideNext();
const storyPrev = () => storySwiper.value?.slidePrev();

const footer = ref([
  { name: "Tentang", url: "#", add: true }, { name: "Bantuan", url: "#", add: true },
  { name: "Pers", url: "#", add: true }, { name: "API", url: "#", add: true },
  { name: "Pekerjaan", url: "#", add: true }, { name: "Privasi", url: "#", add: true },
  { name: "Ketentuan", url: "#", add: true }, { name: "Lokasi", url: "#", add: true },
  { name: "Bahasa", url: "#", add: true }, { name: "Verifikasi Khawarizmi", url: "#" },
]);

const formatDate = (dateString) => {
  if (!dateString) return 'Baru saja';
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long' });
};

const formatModalDate = (dateString) => {
  if (!dateString) return 'Baru saja';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return `${diffInSeconds}d`;
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m`;
  if (diffInMinutes < 60 * 24) return `${Math.floor(diffInMinutes / 60)}j`;
  if (diffInMinutes < 60 * 24 * 30) return `${Math.floor(diffInMinutes / (60 * 24))}h`;
  
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
};

// =================================================================
// --- ON MOUNTED (FIXED UNLIMITED SCROLL) ---
// =================================================================
onMounted(async () => {
  try {
    // 1. Panggil data user & story dulu (ini cepat)
    await Promise.all([
        fetchStoriesAndSuggestions(),
        fetchCurrentUser()
    ]);
    
    // 2. Panggil postingan pertama (ini yang lama)
    await fetchPosts(); // <-- KEMBALI KE KODE ASLI

    // 3. TUNGGU Vue selesai me-render postingan pertama
    await nextTick(); 

    // 4. SEKARANG bottomTrigger.value sudah ada di DOM
    const scrollObserver = new IntersectionObserver(async (entries) => {
      // Kita buat threshold 0.5 (50% terlihat) agar lebih sensitif
      // Cek jika terlihat DAN tidak sedang loading DAN ada halaman berikutnya
      if (entries[0].isIntersecting && !isLoadingMore.value && postsHasMore.value) { 
        try {
          await fetchPosts(); // <-- KEMBALI KE KODE ASLI
        } catch (scrollErr) {
          console.error("Gagal memuat post lanjutan:", scrollErr);
          // Tidak perlu redirect, cukup hentikan loading
          isLoadingMore.value = false;
        }
      }
    }, { threshold: 0.5 }); // <-- Threshold diubah ke 0.5 (lebih baik)

    // 5. Pasang observernya
    if (bottomTrigger.value) {
      scrollObserver.observe(bottomTrigger.value);
    } else {
      // Ini terjadi jika fetchPosts pertama tidak mengembalikan post sama sekali
      console.warn("bottomTrigger ref tidak ditemukan (mungkin tidak ada postingan awal).");
    }

  } catch (err) {
    // Ini adalah logic penanganan Error 500/401 dari fetch utama
    console.error("Gagal memuat data penting (Error dari API):", err);
    // FIX: Tambahkan ?. untuk menghindari error jika 'err' bukan object
    if (err?.statusCode === 500 || err?.statusCode === 401) {
      alert("Sesi Anda bermasalah atau server sedang error. Harap login kembali.");
      authToken.value = null; 
      router.push('/'); 
    } else {
      fetchError.value = err; 
    }
  }
});
</script>

<template>
  <section class="absolute top-0 right-0 w-[calc(100%-250px)]">
    <section class="p-5 flex justify-center max-w-7xl mx-auto gap-x-8">
      
      <section class="w-full max-w-lg">
        
        <section class="relative w-full mb-8">
          <div v-if="storiesPending" class="flex space-x-4 animate-pulse">
            <div v-for="i in 5" :key="i" class="flex flex-col items-center space-y-1 p-1">
              <div class="bg-gray-200 p-1 rounded-full"><div class="block w-16 h-16 p-1 rounded-full bg-gray-300"></div></div>
              <div class="h-4 w-12 bg-gray-300 rounded"></div>
            </div>
          </div>
          
          <Swiper
            v-else
            :modules="modules"
            :slides-per-view="5"
            :slides-per-group="5"
            :space-between="16"
          >
            <SwiperSlide key="my-story">
              <div class="flex flex-col items-center space-y-1 p-1">
                <div class="relative bg-white p-1 rounded-full">
                  <div @click="router.push('/stories/create')" class="block w-16 h-16 p-1 rounded-full bg-white relative cursor-pointer">
                    <img v-if="user" :src="user.profile_picture_url" class="h-full w-full rounded-full object-cover" />
                    <Icon v-else name="material-symbols-light:person-rounded" class="h-full w-full rounded-full object-cover text-gray-400" />
                    <button class="absolute bottom-0 right-0 bg-blue-500 h-6 w-6 rounded-full text-white text-xl flex items-center justify-center border-2 border-white">+</button>
                  </div>
                </div>
                <a class="text-xs truncate w-16 text-center">Cerita Anda</a>
              </div>
            </SwiperSlide>

            <SwiperSlide v-if="storiesFeed.length === 0 && !storiesPending">
              <p class="text-sm text-gray-500 text-center">(Tidak ada story)</p>
            </SwiperSlide>
            
            <SwiperSlide v-for="story in storiesFeed" :key="story.user_id">
              <div class="flex flex-col items-center space-y-1 p-1">
                <div class="relative bg-gradient-to-tr from-ps-accent-yellow to-ps-accent-green p-1 rounded-full">
                  <div @click="router.push(`/stories/${story.username}`)" class="block w-16 h-16 p-1 rounded-full bg-white cursor-pointer">
                    <img
                      class="h-full w-full rounded-full object-cover"
                      :src="story.profile_picture_url"
                      alt="story"
                    />
                  </div>
                </div>
                <a class="text-xs truncate w-16 text-center">{{ story.username }}</a>
              </div>
            </SwiperSlide>
          </Swiper>
          
          <div @click="storyPrev" class="absolute z-10 w-8 h-8 flex items-center justify-center rounded-full top-7 -left-4">
            <Icon name="ion:chevron-back-circle" class="w-8 h-8 text-gray-800 bg-white rounded-full cursor-pointer transition"/>
          </div>
          <div @click="storyNext" class="absolute z-10 w-8 h-8 flex items-center justify-center rounded-full top-7 -right-4">
            <Icon name="ion:chevron-forward-circle" class="w-8 h-8 text-gray-800 bg-white rounded-full cursor-pointer transition"/>
          </div>
        </section>

        <section>
          <div v-if="postsPending && posts.length === 0" class="mx-auto w-full space-y-8 animate-pulse">
             <div v-for="i in 2" :key="i" class="bg-white rounded-xl p-4 shadow-sm">
                <div class="flex items-center mb-3">
                  <div class="h-10 w-10 bg-gray-300 rounded-full mr-3"></div>
                  <div class="flex-1 space-y-1">
                    <div class="h-4 w-32 bg-gray-300 rounded"></div>
                    <div class="h-3 w-24 bg-gray-200 rounded"></div>
                  </div>
                </div>
                <div class="w-full aspect-[4/5] bg-gray-300 rounded-lg"></div>
                <div class="mt-4 h-4 w-3/4 bg-gray-300 rounded"></div>
             </div>
          </div>
          <div v-else-if="fetchError && posts.length === 0" class="text-center py-10 text-red-600">
            <h2>Oops, gagal memuat postingan.</h2>
            <p>{{ fetchError.data?.message || fetchError.message }}</p>
          </div>
          <div v-else-if="posts.length === 0 && !postsPending" class="text-center py-10 text-gray-500">
            <p>Tidak ada postingan untuk ditampilkan saat ini.</p>
          </div>
          
          <div v-else class="mx-auto w-full"> 
            <div>
              <div v-for="post in posts" :key="post.post_id" class="relative mb-5 bg-white rounded-xl shadow-sm">
                
                <div class="flex items-center justify-between p-3">
                  <div class="flex items-center">
                    <div class="relative bg-gradient-to-tr from-ps-accent-yellow to-ps-accent-green p-0.5 rounded-full">
                      <div class="block w-10 h-10 p-0.5 rounded-full bg-white">
                        <img
                          class="h-full w-full rounded-full object-cover"
                          :src="post.user?.profile_picture_url"
                          alt="avatar"
                        />
                      </div>
                    </div>
                    <div class="px-3 flex flex-col justify-center">
                      <h1 class="font-semibold text-sm">{{ post.user?.username }}</h1>
                      <h2 class="text-xs text-gray-500">{{ formatDate(post.created_at) }}</h2>
                    </div>
                  </div>
                  <div>
                    <button 
                      v-if="user && post.user && user.user_id !== post.user.user_id"
                      @click="handleFollow(post.user)" 
                      class="font-semibold text-sm px-2"
                      :class="post.user.is_following ? 'text-gray-600' : 'text-blue-500'"
                    >
                      {{ post.user.is_following ? 'Mengikuti' : 'Ikuti' }}
                    </button>
                  </div>
                </div>
                
                <div 
                  class="relative w-full bg-black rounded-lg overflow-hidden flex justify-center items-center aspect-[4/5]"
                  @dblclick="handleLike(post)"
                >
                  <video 
                    v-if="post.is_video"
                    v-autoplay-video
                    :muted="isMuted" 
                    loop 
                    playsinline
                    :src="post.media_url" 
                    class="w-full h-full object-contain"
                    @click.prevent="toggleVideoPlayFeed" 
                  ></video>
                  
                  <img 
                    v-else 
                    v-autoplay-music="post.music_preview_url"
                    :src="post.media_url" 
                    :alt="post.caption || 'Gambar post'" 
                    class="w-full h-full object-contain"
                  />
                  
                  <Icon
                    v-if="postHeartAnimation[post.post_id]"
                    name="ion:heart"
                    class="absolute inset-0 m-auto w-24 h-24 text-white drop-shadow-lg animate-like-pop"
                  />
                  
                  <button v-if="post.is_video || post.music_preview_url" @click.stop="isMuted = !isMuted" class="absolute bottom-3 right-3 bg-black bg-opacity-50 rounded-full p-2 text-white z-10">
                    <Icon :name="isMuted ? 'ion:volume-mute-outline' : 'ion:volume-high-outline'" class="h-5 w-5" />
                  </button>
                </div>
                
                <div class="mt-4 p-3">
                  <div class="flex justify-between items-center">
                    <div class="flex items-center space-x-4">
                      <div class="flex items-center justify-center cursor-pointer" @click="handleLike(post)">
                        <Icon 
                          :class="[post.is_liked ? 'text-red-500' : 'text-gray-700']" 
                          :name="post.is_liked ? 'ion:heart' : 'ion:heart-outline'" 
                          class="h-7 w-7 transition-colors"
                        />
                        <span class="ml-1 text-sm font-semibold">{{ post.likes_count }}</span>
                      </div>
                      
                      <div @click="openCommentModal(post)" class="flex items-center justify-center cursor-pointer text-gray-700">
                        <Icon name="ion:chatbubble-outline" class="h-7 w-7" />
                        <span class="ml-1 text-sm font-semibold">{{ post.comments_count }}</span>
                      </div>
                      
                    </div>
                    <div class="flex items-center justify-center cursor-pointer">
                      <Icon 
                        :class="[post.is_bookmarked ? 'text-black' : 'text-gray-700']" 
                        :name="post.is_bookmarked ? 'ion:bookmark' : 'ion:bookmark-outline'" 
                        @click="toggleSave" 
                        class="h-7 w-7"
                      />
                    </div>
                  </div>

                  <div 
                    v-if="post.music_track_name && !post.is_video" 
                    class="flex items-center space-x-2 truncate p-2 bg-gray-100 rounded-lg mt-3 mb-2"
                  >
                    <Icon name="ion:radio-outline" class="h-5 w-5 text-gray-700 flex-shrink-0 animate-pulse" />
                    <div class="truncate">
                      <p class="text-sm font-semibold truncate">{{ post.music_track_name }}</p>
                      <p class="text-xs text-gray-500 truncate">{{ post.music_artist_name || 'Artis Tidak Dikenal' }}</p>
                    </div>
                  </div>
                  
                  <div class="mt-3 text-sm">
                    <span class="font-semibold">{{ post.user?.username }}</span>
                    <span v-if="!post.caption || post.caption.length <= captionLimit || expandedCaptions[post.post_id]">
                      {{ post.caption }}
                    </span>
                    <span v-else>
                      {{ post.caption.substring(0, captionLimit) }}...
                    </span>
                    
                    <button 
                      v-if="post.caption && post.caption.length > captionLimit" 
                      @click="toggleCaption(post.post_id)" 
                      class="text-zinc-500 cursor-pointer ml-1"
                    >
                      {{ expandedCaptions[post.post_id] ? 'sembunyikan' : 'selengkapnya' }}
                    </button>
                    
                    <div class="flex items-center text-xs mt-1 text-gray-400">
                      <p>{{ formatDate(post.created_at) }}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div ref="bottomTrigger" class="h-10"></div>
              <div v-if="isLoadingMore" class="text-center py-4">
                <Icon name="line-md:loading-loop" class="w-8 h-8 text-gray-500" />
              </div>

            </div>
          </div>
        </section>
      </section>

      <section class="w-96 py-4 pr-2 pl-5 sticky top-0 h-screen overflow-y-auto hidden lg:block">
        
        <div v-if="userPending" class="flex items-center justify-between animate-pulse">
          <div class="flex items-center justify-center">
            <div class="w-12 h-12 p-1 rounded-full bg-gray-300"></div>
            <div class="w-32 px-2 flex flex-col justify-center space-y-1">
              <div class="h-4 w-24 bg-gray-300 rounded"></div>
              <div class="h-3 w-16 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
        <div v-else-if="user" class="flex items-center justify-between">
          <div class="flex items-center justify-center">
            <div class="flex items-center space-y-1 p-1">
              <a class="block w-12 h-12 p-1 rounded-full bg-white">
                <img
                  class="h-full w-full rounded-full object-cover"
                  :src="user.profile_picture_url"
                  alt="My Avatar"
                />
              </a>
            </div>
            <div class="w-32 px-1 flex flex-col justify-center">
              <h1 class="font-semibold -mb-0.5 mr-2">{{ user.username }}</h1>
              <h2 class="text-sm -mt-0.5 text-zinc-700">{{ user.full_name }}</h2>
            </div>
          </div>
          <div>
              <a @click.prevent="handleLogout" class="text-blue-500 font-semibold cursor-pointer hover:underline">Alihkan</a>
          </div>
        </div>
        
        <div>
          <div class="flex items-center justify-between my-5 text-sm">
            <p class="text-gray-500 font-semibold">Disarankan untuk Anda</p>
            <a class="font-semibold text-blue-500 hover:underline">Lihat Semua</a>
          </div>
          
          <div v-if="suggestionsPending" class="space-y-3 animate-pulse">
            <div v-for="i in 5" :key="i" class="flex items-center justify-between mb-2">
              <div class="flex items-center">
                <div class="h-10 w-10 bg-gray-300 rounded-full mr-3"></div>
                <div>
                  <div class="h-4 w-24 bg-gray-300 rounded mb-1"></div>
                  <div class="h-3 w-32 bg-gray-200 rounded"></div>
                </div>
              </div>
              <div class="h-6 w-12 bg-blue-300 rounded"></div>
            </div>
          </div>

          <div v-if="suggestions.length === 0 && !suggestionsPending" class="text-sm text-gray-500">
            (Tidak ada saran)
          </div>
          
          <div
            v-else
            class="flex items-center justify-between mb-2"
            v-for="sugUser in suggestions"
            :key="sugUser.user_id"
          >
            <div class="flex items-center justify-center">
              <div class="flex items-center space-y-1 p-0.5">
                <a class="block w-10 h-10 p-0.5 rounded-full bg-white"> 
                  <img
                    class="h-full w-full rounded-full object-cover"
                    :src="sugUser.profile_picture_url"
                    alt="avatar"
                  />
                </a>
              </div>
              <div class="px-2 flex flex-col justify-center">
                <a class="font-semibold text-sm hover:underline">{{ sugUser.username }}</a>
                <h2 class="w-full text-xs text-gray-500 truncate">
                  Disarankan untuk Anda
                </h2>
              </div>
            </div>
            <div>
              <button 
                @click="handleFollow(sugUser)" 
                class="text-sm font-semibold cursor-pointer hover:underline"
                :class="sugUser.is_following ? 'text-gray-600' : 'text-blue-500'"
              >
                {{ sugUser.is_following ? 'Mengikuti' : 'Ikuti' }}
              </button>
            </div>
          </div>
        </div>

        <div class="mt-7 text-zinc-700">
          <div class="flex flex-wrap">
            <div
              class="flex items-center text-sm"
              v-for="item in footer"
              :key="item.name"
            >
              <a :href="item.url">{{ item.name }}</a>
              <Icon
                v-if="item.add"
                name="ion:ellipse"
                class="w-0.5 h-0.5 mt-0.5 mx-[5px] text-zinc-700"
              />
            </div>
          </div>
          <p class="text-sm mt-4">&copy; 2025 PORTALSI FROM ALKHAWARIZMI</p>
        </div>
      </section>

      <section
        class="fixed bottom-5 right-10 bg-ps-bg-dark hover:bg-ps-bg-secondary p-2 rounded-full text-white cursor-pointer"
        :class="{'hidden': true}" 
      >
      </section>
    </section>
    
    <div 
        v-if="showLogoutModal"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4"
    >
        <div 
            class="absolute inset-0 bg-black bg-opacity-70 backdrop-blur-sm"
            @click="showLogoutModal = false"
        ></div>

        <div class="bg-white rounded-lg shadow-2xl overflow-hidden w-full max-w-xs z-[101] flex flex-col">
          
          <div class="px-6 pt-6 pb-2 flex items-center">
            <Icon name="ion:alert-circle-outline" class="w-6 h-6 text-red-500 mr-2 flex-shrink-0" />
            <h3 class="text-lg font-semibold text-gray-800">Konfirmasi Alihkan Akun</h3>
          </div>

          <div class="px-6 py-4 text-sm text-gray-600">
            <p class="mb-2">Anda akan keluar dari akun:</p>
            <p class="text-base font-bold text-black mb-4">{{ user?.username || 'Akun Ini' }}</p>
            <p>Apakah Anda yakin ingin Beralih Akun? Anda akan diarahkan ke halaman Login.</p>
          </div>

          <div class="flex border-t border-gray-200">
            <button 
              @click="showLogoutModal = false"
              class="flex-1 py-3 text-sm text-gray-700 font-semibold hover:bg-gray-50 transition"
            >
              BATAL
            </button>
            <button 
              @click="handleLogoutConfirmed"
              class="flex-1 py-3 text-sm text-red-500 font-semibold hover:bg-red-50 transition border-l border-gray-200"
            >
              OK
            </button>
          </div>
        </div>
    </div>

    <div 
      v-if="showCommentModal && selectedPost"
      class="fixed inset-0 z-[70] flex items-center justify-center p-4"
    >
      <div 
        class="absolute top-0 right-0 w-screen h-screen bg-black bg-opacity-70 backdrop-blur-sm" 
        @click="closeCommentModal"
      ></div>
      
      <Icon
        class="absolute top-3 right-5 w-10 h-10 z-[80] cursor-pointer text-white hover:opacity-70 transition"
        name="ion:close-outline"
        @click="closeCommentModal"
      ></Icon>

      <div
        class="relative w-full max-w-[90vw] lg:max-w-4xl h-[90vh] bg-white grid grid-cols-1 md:grid-cols-2 overflow-hidden shadow-2xl rounded-lg z-[75]"
      >
        
        <div 
          class="relative w-full h-[40vh] md:h-full bg-black flex items-center justify-center overflow-hidden order-1 md:order-2"
          @click.prevent.self="selectedPost?.is_video && toggleModalVideoPlay($event)"
          @dblclick.stop="handleModalDoubleClick"
        >
          <div v-if="modalLoading" class="grid place-items-center w-full h-full">
               <Icon name="line-md:loading-loop" class="w-10 h-10 text-white" />
          </div>
          <template v-else>
            <div class="relative w-full h-full flex items-center justify-center">
              <div class="w-full h-full">
                <video 
                  v-if="selectedPost.is_video"
                  :src="selectedPost.media_url" 
                  class="w-full h-full object-contain"
                  @click.prevent="toggleModalVideoPlay"
                  autoplay
                  loop
                  :muted="isMuted"
                  playsinline
                ></video>
                <Icon
                  v-if="selectedPost.is_video && isModalVideoPaused"
                  name="ion:play-circle-outline"
                  class="absolute inset-0 m-auto w-16 h-16 text-white opacity-80 drop-shadow-lg cursor-pointer"
                  @click.stop="toggleModalVideoPlay"
                />
                
                <img
                  v-else
                  :src="selectedPost.media_url" 
                  :alt="selectedPost.caption || 'Post image'"
                  class="w-full h-full object-contain"
                  @dblclick="handleModalDoubleClick"
                />
              </div>
            </div>
             <button 
                v-if="selectedPost.is_video || selectedPost.music_preview_url" 
                @click.stop="isMuted = !isMuted" 
                class="absolute bottom-3 right-3 bg-black bg-opacity-50 rounded-full p-2 text-white z-10"
            >
                <Icon :name="isMuted ? 'ion:volume-mute-outline' : 'ion:volume-high-outline'" class="h-5 w-5" />
            </button>
          </template>
        </div>

        <div class="w-full h-[50vh] md:h-full flex flex-col bg-white overflow-hidden order-2 md:order-1">
          
          <div class="flex items-center justify-between border-b px-4 py-3 flex-shrink-0">
            <div class="flex items-center space-x-3">
              <img
                :src="selectedPost.user?.profile_picture_url"
                class="w-8 h-8 rounded-full object-cover"
              />
              <div>
                <h2 class="text-sm font-semibold">
                  {{ selectedPost.user?.username }}
                </h2>
              </div>
            </div>
            <Icon class="text-lg text-gray-700 cursor-pointer hover:text-black" name="ion:ellipsis-horizontal" />
          </div>

          <div v-if="modalLoading" class="flex-1 overflow-y-auto custom-scrollbar pt-4 px-4 space-y-4">
              <div v-for="i in 3" :key="i" class="flex space-x-3 animate-pulse">
                  <div class="w-8 h-8 bg-gray-200 rounded-full flex-shrink-0"></div>
                  <div class="flex-1 space-y-2 pt-1">
                      <div class="h-3 w-3/4 bg-gray-200 rounded"></div>
                      <div class="h-3 w-1/2 bg-gray-200 rounded"></div>
                  </div>
              </div>
          </div>
          
          <div v-else-if="modalError" class="flex-1 grid place-items-center text-center text-red-500 p-5">
            <p>{{ modalError }}</p>
          </div>
          
          <div v-else class="flex-1 overflow-y-auto custom-scrollbar pt-4 pb-4">
            
            <div v-if="selectedPost.caption" class="flex items-start px-4 pb-4 mb-4 border-b">
              <img
                :src="selectedPost.user?.profile_picture_url"
                class="w-8 h-8 rounded-full object-cover flex-shrink-0 mr-3"
              />
              <div class="flex-1">
                <p class="text-sm leading-snug">
                  <span class="font-semibold mr-1">{{ selectedPost.user?.username }}</span>
                  {{ selectedPost.caption }}
                </p>
                <div class="flex space-x-2 mt-2 text-neutral-500 text-xs">
                  <span>{{ formatModalDate(selectedPost.created_at) }}</span>
                </div>
              </div>
            </div>

            <div v-for="comment in modalComments" :key="comment.comment_id" class="px-4 py-2">
              <div class="flex justify-between items-start space-x-2">
                <div class="flex space-x-3 flex-1">
                  <img
                    :src="comment.user.profile_picture_url"
                    class="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                  <div class="flex-1">
                    <div v-if="editingComment?.comment_id !== comment.comment_id">
                      <p class="text-sm leading-snug">
                        <span class="font-semibold mr-1">{{ comment.user.username }}</span>
                        {{ comment.content }}
                      </p>
                      <div class="flex space-x-3 items-center mt-1 text-neutral-500 text-xs">
                        <span class="font-medium">{{ formatModalDate(comment.created_at) }}</span>
                        <span v-if="comment.likes_count > 0" class="font-semibold cursor-pointer">
                          {{ comment.likes_count }} suka
                        </span>
                        <span @click="startReply(comment)" class="font-semibold cursor-pointer hover:text-gray-800">Balas</span>
                        <template v-if="user && comment.user.user_id === user.user_id">
                          <span @click="startEdit(comment)" class="font-semibold cursor-pointer hover:text-gray-800">Edit</span>
                          <span @click="deleteComment(comment)" class="font-semibold cursor-pointer text-red-500 hover:text-red-700">Hapus</span>
                        </template>
                      </div>
                    </div>
                    
                    <div v-else>
                      <textarea
                        :id="`edit-input-${comment.comment_id}`"
                        v-model="commentEditInput"
                        class="w-full text-sm p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        rows="2"
                      ></textarea>
                      <div class="flex space-x-2 mt-1">
                        <button @click="submitEditComment" class="text-xs font-semibold text-blue-500">Simpan</button>
                        <button @click="cancelEdit" class="text-xs text-gray-500">Batal</button>
                      </div>
                    </div>

                  </div>
                </div>
                <Icon
                  :class="[
                    'text-sm active:scale-75 cursor-pointer flex-shrink-0',
                    comment.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-gray-700',
                  ]"
                  :name="comment.is_liked ? 'ion:heart' : 'ion:heart-outline'"
                  @click="toggleCommentLike(comment)"
                />
              </div>
              
              <div v-if="replyingToComment?.comment_id === comment.comment_id" class="pl-11 mt-2">
                <textarea 
                  :id="`reply-input-${comment.comment_id}`"
                  v-model="commentReplyInput" 
                  class="w-full text-sm p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500" 
                  :placeholder="`Membalas ${comment.user.username}...`"
                  rows="2"
                ></textarea>
                <div class="flex space-x-2 mt-1">
                  <button @click="submitReply(comment)" class="text-xs font-semibold text-blue-500">Kirim</button>
                  <button @click="cancelReply" class="text-xs text-gray-500">Batal</button>
                </div>
              </div>

              <div v-if="comment.replies && comment.replies.length > 0" class="pl-11 mt-3 space-y-3">
                <div v-for="reply in comment.replies" :key="reply.comment_id" class="flex justify-between items-start space-x-2">
                  <div class="flex space-x-3 flex-1">
                    <img
                      :src="reply.user.profile_picture_url"
                      class="w-8 h-8 rounded-full object-cover flex-shrink-0"
                    />
                    <div class="flex-1">
                       <div v-if="editingComment?.comment_id !== reply.comment_id">
                        <p class="text-sm leading-snug">
                          <span class="font-semibold mr-1">{{ reply.user.username }}</span>
                          {{ reply.content }}
                        </p>
                        <div class="flex space-x-3 items-center mt-1 text-neutral-500 text-xs">
                          <span class="font-medium">{{ formatModalDate(reply.created_at) }}</span>
                          <span v-if="reply.likes_count > 0" class="font-semibold cursor-pointer">{{ reply.likes_count }} suka</span>
                          <template v-if="user && reply.user.user_id === user.user_id">
                            <span @click="startEdit(reply)" class="font-semibold cursor-pointer hover:text-gray-800">Edit</span>
                            <span @click="deleteComment(reply)" class="font-semibold cursor-pointer text-red-500 hover:text-red-700">Hapus</span>
                          </template>
                        </div>
                      </div>
                      
                      <div v-else>
                        <textarea
                          :id="`edit-input-${reply.comment_id}`"
                          v-model="commentEditInput"
                          class="w-full text-sm p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                          rows="2"
                        ></textarea>
                        <div class="flex space-x-2 mt-1">
                          <button @click="submitEditComment" class="text-xs font-semibold text-blue-500">Simpan</button>
                          <button @click="cancelEdit" class="text-xs text-gray-500">Batal</button>
                        </div>
                      </div>

                    </div>
                  </div>
                   <Icon
                    :class="[
                      'text-sm active:scale-75 cursor-pointer flex-shrink-0',
                      reply.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-gray-700',
                    ]"
                    :name="reply.is_liked ? 'ion:heart' : 'ion:heart-outline'"
                    @click="toggleCommentLike(reply)"
                  />
                </div>
              </div>

            </div>
            
            <div v-if="!modalLoading && modalComments.length === 0 && !selectedPost.caption" class="text-center text-gray-500 pt-10">
              <p class="font-semibold text-lg">Belum ada komentar</p>
              <p class="text-sm">Jadilah yang pertama berkomentar.</p>
            </div>
          </div>

          <div class="border-t bg-white flex-shrink-0 p-4">
            <div class="flex justify-between mb-3">
              <div class="flex space-x-4">
                <Icon
                  :class="[
                    'text-2xl font-semibold active:scale-75 cursor-pointer transition-colors',
                    selectedPost.is_liked ? 'text-red-500' : 'text-black',
                  ]"
                  :name="selectedPost.is_liked ? 'ion:heart' : 'ion:heart-outline'"
                  @click="handleLike(selectedPost)"
                />
                <Icon
                  class="text-2xl font-semibold text-gray-700 hover:text-black active:scale-75 cursor-pointer transition-colors"
                  name="ion:chatbubble-outline"
                />
                <Icon
                  class="text-2xl font-semibold text-gray-700 hover:text-black active:scale-75 cursor-pointer transition-colors"
                  name="ion:send-outline"
                />
              </div>
              <Icon
                :class="[
                  'text-2xl font-semibold active:scale-75 cursor-pointer transition-colors',
                  selectedPost.is_bookmarked ? 'text-black' : 'text-gray-700 hover:text-black',
                ]"
                :name="selectedPost.is_bookmarked ? 'ion:bookmark' : 'ion:bookmark-outline'"
                @click="toggleSave"
              />
            </div>
            
            <div v-if="selectedPost.likes_count > 0" class="mb-3">
              <p class="text-sm font-semibold">{{ selectedPost.likes_count }} suka</p>
            </div>
            
            <div class="text-xs text-neutral-500 mb-4">
              {{ formatDate(selectedPost.created_at) }}
            </div>

            <div
              class="flex items-center border-t border-gray-300 pt-4 space-x-3"
            >
              <img v-if="user && user.profile_picture_url" :src="user.profile_picture_url" class="w-8 h-8 rounded-full object-cover" />
              <Icon v-else class="text-3xl text-gray-400" name="ion:happy-outline" />
              
              <input
                v-model="modalCommentInput"
                type="text"
                placeholder="Tambahkan komentar..."
                class="flex-1 bg-transparent outline-none text-sm p-2"
                @keyup.enter="postComment"
              />
              <button 
                @click="postComment" 
                class="text-sm font-semibold text-blue-500 cursor-pointer" 
                :disabled="!modalCommentInput.trim()"
                :class="{'opacity-50': !modalCommentInput.trim(), 'hover:text-blue-600': modalCommentInput.trim()}"
              >
                Kirim
              </button>
            </div>
          </div>
        </div>
        
      </div>
    </div>
  </section>
</template>

<style scoped>
/* Animasi untuk double-tap like */
@keyframes like-pop {
  0% {
    transform: scale(0.5);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
  100% {
    transform: scale(1);
    opacity: 0;
  }
}
.animate-like-pop {
  animation: like-pop 1s ease-out;
}

/* Custom scrollbar untuk kolom komentar */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}
.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f1f1;
}
.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #888;
}
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #c1c1c1 #f1f1f1;
}
</style>