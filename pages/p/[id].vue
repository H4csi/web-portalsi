<script setup>
import { useRouter, useRoute } from "vue-router";
import { ref, onMounted, computed } from "vue";
import { useFetch } from '#app'; 
import { Swiper, SwiperSlide, Navigation, Pagination } from "swiper/vue";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

// --- PENTING: Menggunakan layout 'flat' untuk menghilangkan sidebar ---
definePageMeta({
  layout: 'flat'
});
// ------------------------------------------------------------------

const modules = [Pagination, Navigation];
const router = useRouter();
const route = useRoute();

// --- 1. PENGATURAN API & STATE ---
const BASE_URL = 'https://api-new.portalsi.com/api';
const authToken = useCookie('authToken');
const postId = computed(() => route.params.id); 

// Data dinamis
const post = ref(null);
const comments = ref([]);
const user = ref(null); 

// State UI
const isLoading = ref(true);
const fetchError = ref(null);
const newComment = ref(''); 

// Fungsi untuk kembali
const goBack = () => {
  router.back();
};

// --- 2. LOGIKA FETCH DATA ---
onMounted(async () => {
  if (!postId.value || !authToken.value) {
    fetchError.value = { message: "Post ID atau Token tidak ditemukan." };
    isLoading.value = false;
    return;
  }
  
  isLoading.value = true;
  fetchError.value = null; 
  
  try {
    const [postRes, commentsRes, userRes] = await Promise.all([
      useFetch(`${BASE_URL}/posts/${postId.value}`, { 
        headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' }
      }),
      useFetch(`${BASE_URL}/posts/${postId.value}/comments`, {
        headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' }
      }),
      useFetch(`${BASE_URL}/user`, {
        headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' }
      })
    ]);

    if (postRes.error.value) throw new Error(`Post: ${postRes.error.value.data?.message || postRes.error.value.message}`);
    if (commentsRes.error.value) throw new Error(`Comments: ${commentsRes.error.value.data?.message || commentsRes.error.value.message}`);
    if (userRes.error.value) throw new Error(`User: ${userRes.error.value.data?.message || userRes.error.value.message}`);

    post.value = postRes.data.value;
    if (commentsRes.data.value && commentsRes.data.value.comments) {
      comments.value = commentsRes.data.value.comments;
    }
    user.value = userRes.data.value;
    
  } catch (err) {
    console.error('❌ Gagal fetch data post detail:', err);
    fetchError.value = { message: err.message || 'Error tidak diketahui.' };
  } finally {
    isLoading.value = false;
  }
});

// --- 3. LOGIKA INTERAKSI (LIKE & KOMENTAR) ---
const handleLike = async () => {
  if (!post.value) return;
  const oldLiked = post.value.is_liked;
  const oldLikesCount = post.value.likes_count;

  post.value.is_liked = !post.value.is_liked;
  post.value.is_liked ? post.value.likes_count++ : post.value.likes_count--;
  
  try {
    const { error } = await useFetch(`${BASE_URL}/posts/${postId.value}/like`, { method: 'POST', headers: { 'Authorization': `Bearer ${authToken.value}` } });
    if (error.value) throw error.value;
  } catch (e) {
    post.value.is_liked = oldLiked;
    post.value.likes_count = oldLikesCount;
  }
};

const toggleCommentLike = (comment) => {
  console.warn('API for liking comments not provided. Simulating click.');
  comment.is_liked = !comment.is_liked;
  comment.is_liked ? comment.likes_count++ : comment.likes_count--;
};

const postComment = async () => {
  const content = newComment.value.trim();
  if (!content) return;

  const POST_COMMENT_URL = `${BASE_URL}/posts/${postId.value}/comments`;
  try {
    const { error } = await useFetch(POST_COMMENT_URL, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' },
      body: { content: content }
    });

    if (error.value) throw error.value;
    newComment.value = '';
    
    // Refresh list komentar
    const commentsRes = await useFetch(`${BASE_URL}/posts/${postId.value}/comments`, {
      headers: { 'Authorization': `Bearer ${authToken.value}` }
    });
    if (commentsRes.data.value && commentsRes.data.value.comments) {
      comments.value = commentsRes.data.value.comments;
    }

  } catch (err) {
    alert('Gagal mengirim komentar: ' + (err.message || err));
  }
};

const toggleSave = () => {
  if (!post.value) return;
  post.value.is_bookmarked = !post.value.is_bookmarked;
};

// Fungsi format tanggal
const formatDate = (dateString) => {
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

// Untuk menampilkan "Disukai oleh ..."
const getLikedByText = computed(() => {
  if (!post.value || post.value.likes_count === 0) return '';
  const firstLikerName = post.value.user?.username || 'Seseorang';
  
  if (post.value.likes_count === 1) {
    return `Disukai oleh ${firstLikerName}`;
  } else if (post.value.likes_count > 1) {
    return `Disukai oleh ${firstLikerName} dan ${post.value.likes_count - 1} lainnya`;
  }
  return '';
});

</script>

<template>
  <section class="fixed inset-0 z-[60] flex items-center justify-center p-4">
    
    <div 
      class="absolute top-0 right-0 w-screen h-screen bg-black bg-opacity-70 backdrop-blur-sm" 
      @click="goBack"
    ></div>
    
    <Icon
      class="absolute top-3 right-5 w-10 h-10 z-20 cursor-pointer text-white"
      name="ion:close-outline"
      @click="goBack"
    ></Icon>

    <div v-if="isLoading" class="relative w-full max-w-lg h-[70vh] bg-neutral-900 grid place-items-center rounded-lg shadow-2xl">
       <Icon name="line-md:loading-loop" class="w-16 h-16 text-white" />
    </div>

    <div v-else-if="fetchError" class="relative w-full max-w-lg h-auto bg-white grid place-items-center rounded-lg shadow-2xl">
       <div class="text-center p-8">
         <h2 class="text-2xl font-bold text-red-600">Gagal Memuat</h2>
         <p class="text-gray-600 mt-2">{{ fetchError.message }}</p>
         <button @click="goBack" class="mt-6 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Kembali</button>
       </div>
    </div>
    
    <div
      v-else-if="post"
      class="relative w-full max-w-[90vw] lg:max-w-[80vw] h-[90vh] bg-white grid grid-cols-1 md:grid-cols-[450px_minmax(0,_1fr)] overflow-hidden shadow-2xl rounded-lg z-10"
    >
      
      <div class="w-full h-full flex flex-col bg-white overflow-hidden">
        
        <div class="flex items-center justify-between border-b px-4 py-3 flex-shrink-0">
          <div class="flex items-center space-x-3">
            <img
              :src="post.user?.profile_picture_url"
              class="w-8 h-8 rounded-full object-cover"
            />
            <div>
              <h2 class="text-sm font-semibold">
                {{ post.user?.username }}
              </h2>
            </div>
          </div>
          <Icon class="text-lg text-gray-700 cursor-pointer hover:text-black" name="ion:ellipsis-horizontal" />
        </div>

        <div class="flex-1 overflow-y-auto custom-scrollbar pt-2">
          
          <div v-if="post.caption" class="flex items-start px-4 py-2">
            <img
              :src="post.user?.profile_picture_url"
              class="w-8 h-8 rounded-full object-cover flex-shrink-0 mr-3"
            />
            <div class="flex-1">
              <p class="text-sm leading-snug">
                <span class="font-semibold">{{ post.user?.username }}</span>
                {{ post.caption }}
              </p>
              <div class="flex space-x-2 mt-1 text-neutral-500 text-xs">
                <span>{{ formatDate(post.created_at) }}</span>
              </div>
            </div>
          </div>

          <div v-for="comment in comments" :key="comment.comment_id" class="px-4 py-2">
            <div class="flex justify-between items-start">
              <div class="flex space-x-3">
                <img
                  :src="comment.user.profile_picture_url"
                  class="w-8 h-8 rounded-full object-cover flex-shrink-0"
                />
                <div class="flex-1">
                  <p class="text-sm leading-snug">
                    <span class="font-semibold">{{ comment.user.username }}</span>
                    {{ comment.content }}
                  </p>
                  <div class="flex space-x-3 items-center mt-1 text-neutral-500 text-xs">
                    <h2>{{ formatDate(comment.created_at) }}</h2>
                    <h2 v-if="comment.likes_count > 0" class="font-medium cursor-pointer">
                      {{ comment.likes_count }} suka
                    </h2>
                    <h2 class="font-medium cursor-pointer">Balas</h2>
                  </div>
                </div>
              </div>
              <Icon
                :class="[
                  'text-sm active:scale-75 cursor-pointer',
                  comment.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-gray-700',
                ]"
                :name="comment.is_liked ? 'ion:heart' : 'ion:heart-outline'"
                @click="toggleCommentLike(comment)"
              />
            </div>
            
            <div v-if="comment.replies && comment.replies.length > 0" class="pl-12 mt-3 space-y-3">
              <div v-for="reply in comment.replies" :key="reply.comment_id" class="flex justify-between items-start">
                <div class="flex space-x-3">
                   <img
                    :src="reply.user.profile_picture_url"
                    class="w-8 h-8 rounded-full object-cover flex-shrink-0"
                  />
                  <div class="flex-1">
                    <p class="text-sm leading-snug">
                      <span class="font-semibold">{{ reply.user.username }}</span>
                      {{ reply.content }}
                    </p>
                    <div class="flex space-x-3 items-center mt-1 text-neutral-500 text-xs">
                      <h2>{{ formatDate(reply.created_at) }}</h2>
                      <h2 v-if="reply.likes_count > 0" class="font-medium cursor-pointer">{{ reply.likes_count }} suka</h2>
                      <h2 class="font-medium cursor-pointer">Balas</h2>
                    </div>
                  </div>
                </div>
                 <Icon
                  :class="[
                    'text-sm active:scale-75 cursor-pointer',
                    reply.is_liked ? 'text-red-500' : 'text-gray-400 hover:text-gray-700',
                  ]"
                  :name="reply.is_liked ? 'ion:heart' : 'ion:heart-outline'"
                  @click="toggleCommentLike(reply)"
                />
              </div>
            </div>

          </div>
          
          <div v-if="!isLoading && comments.length === 0" class="text-center text-gray-500 pt-10">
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
                  post.is_liked ? 'text-red-500' : 'text-black',
                ]"
                :name="post.is_liked ? 'ion:heart' : 'ion:heart-outline'"
                @click="handleLike"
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
                post.is_bookmarked ? 'text-black' : 'text-gray-700 hover:text-black',
              ]"
              :name="post.is_bookmarked ? 'ion:bookmark' : 'ion:bookmark-outline'"
              @click="toggleSave"
            />
          </div>
          
          <div v-if="post.likes_count > 0" class="mb-3">
            <p class="text-sm font-semibold">{{ getLikedByText }}</p>
          </div>
          
          <div class="text-xs text-neutral-500 mb-4">
            {{ formatDate(post.created_at) }}
          </div>

          <div
            class="flex items-center border-t border-gray-300 pt-4 space-x-3"
          >
            <img v-if="user && user.profile_picture_url" :src="user.profile_picture_url" class="w-6 h-6 rounded-full object-cover" />
            <Icon v-else class="text-2xl text-gray-400" name="ion:happy-outline" />
            
            <input
              v-model="newComment"
              type="text"
              placeholder="Tambahkan komentar..."
              class="flex-1 bg-transparent outline-none text-sm p-2"
              @keyup.enter="postComment"
            />
            <button 
              @click="postComment" 
              class="text-sm font-semibold text-blue-500 cursor-pointer" 
              :disabled="!newComment.trim()"
              :class="{'opacity-50': !newComment.trim(), 'hover:text-blue-600': newComment.trim()}"
            >
              Kirim
            </button>
          </div>
        </div>
      </div>
      
      <div class="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
        <video 
          v-if="post.is_video"
          :src="post.media_url" 
          class="w-full h-full object-contain"
          controls
          autoplay
          loop
          muted
        ></video>
        <img
          v-else
          :src="post.media_url"
          :alt="post.caption || 'Post image'"
          class="w-full h-full object-contain"
        />
      </div>
    </div>
    
    <div v-else class="relative w-full max-w-lg h-auto bg-white grid place-items-center rounded-lg shadow-2xl">
       <div class="text-center p-8">
         <h2 class="text-2xl font-bold text-gray-800">Postingan Tidak Ditemukan</h2>
         <p class="text-gray-600 mt-2">Postingan ini mungkin telah dihapus atau URL-nya salah.</p>
         <button @click="goBack" class="mt-6 px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors">Kembali</button>
       </div>
    </div>
    
  </section>
</template>

<style scoped>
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