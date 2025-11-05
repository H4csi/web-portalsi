<script setup>
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from '#app';
import { useFetch } from '#app';

// --- STATE ---
const BASE_URL = 'https://api-new.portalsi.com/api';
const authToken = useCookie('authToken');
const route = useRoute();
const router = useRouter();
const username = route.params.username; // Ambil username dari URL

// State untuk data
const profile = ref(null);
const followers = ref([]); // State untuk modal followers
const following = ref([]); // State untuk modal following
const pending = ref(true);
const error = ref(null);
const user = ref(null); // State untuk user yang sedang login

// State untuk UI
const showFollowersModal = ref(false);
const showFollowingModal = ref(false);
const activeTab = ref('posts'); // 'posts', 'saved', 'tagged'

// --- FUNGSI FETCH DATA ---
onMounted(async () => {
  pending.value = true;
  error.value = null;
  
  try {
    // 1. Ambil data user yang sedang login (untuk perbandingan is_me)
    const { data: currentUserData } = await useFetch(`${BASE_URL}/user`, {
      headers: { 'Authorization': `Bearer ${authToken.value}` }
    });
    user.value = currentUserData.value;

    // 2. Ambil data profil utama
    const { data: profileData, error: profileError } = await useFetch(
      `${BASE_URL}/profile/${username}`,
      { headers: { 'Authorization': `Bearer ${authToken.value}` } }
    );
    
    if (profileError.value) throw profileError.value;
    
    // Asumsi API mengembalikan data user di dalam properti 'user'
    // Jika tidak, ganti profile.value = profileData.value.user; menjadi profile.value = profileData.value;
    if (!profileData.value) {
         throw new Error("Profil tidak ditemukan atau struktur data salah.");
    }
    
    // Asumsi data profile adalah object utuh
    profile.value = profileData.value;

    // Tambahkan logika is_me (jika tidak ada dari API)
    if (user.value && profile.value) {
      profile.value.is_me = (user.value.username === profile.value.username);
    }

  } catch (err) {
    console.error("Gagal memuat profil:", err);
    error.value = err.message;
  } finally {
    pending.value = false;
  }
});

// Cek apakah ini profil milik sendiri
const isMe = computed(() => {
  if (!user.value || !profile.value) return false;
  return user.value.username === profile.value.username;
});

// --- FUNGSI FOLLOW/UNFOLLOW ---
const handleFollowToggle = async () => {
  if (!profile.value) return;

  const userToToggle = profile.value; 
  const userId = userToToggle.user_id;

  // Optimistic update (langsung ubah UI)
  if (userToToggle.is_following) {
    userToToggle.is_following = false; 
    userToToggle.followers_count--;
  } else {
    userToToggle.is_following = true;
    userToToggle.followers_count++;
  }

  try {
    if (!userToToggle.is_following) { // Logika dibalik, karena kita sudah ubah di atas
      // --- UNFOLLOW ---
      const { error } = await useFetch(`${BASE_URL}/unfollow/${userId}`, { 
        method: 'DELETE', 
        headers: { 'Authorization': `Bearer ${authToken.value}` } 
      });
      if (error.value) throw error.value;
    } else {
      // --- FOLLOW ---
      const { error } = await useFetch(`${BASE_URL}/follow/${userId}`, { 
        method: 'POST', 
        headers: { 'Authorization': `Bearer ${authToken.value}` } 
      });
      if (error.value) throw error.value;
    }
  } catch (e) {
     // Rollback jika API gagal
    console.error("Gagal follow/unfollow:", e);
    if (userToToggle.is_following) {
      userToToggle.is_following = false; 
      userToToggle.followers_count--;
    } else {
      userToToggle.is_following = true;
      userToToggle.followers_count++;
    }
     alert('Gagal melakukan aksi follow/unfollow: ' + e.message);
  }
};

// --- FUNGSI TAMPILKAN FOLLOWERS/FOLLOWING ---
const openFollowersModal = async () => {
  if (!profile.value) return;
  showFollowersModal.value = true;
  // Panggil API List Followers
  const { data } = await useFetch(`${BASE_URL}/users/${profile.value.user_id}/followers`, { 
    headers: { 'Authorization': `Bearer ${authToken.value}` } 
  });
  if (data.value && Array.isArray(data.value.followers)) {
    followers.value = data.value.followers;
  }
};

const openFollowingModal = async () => {
  if (!profile.value) return;
  showFollowingModal.value = true;
  // Panggil API List Following
  const { data } = await useFetch(`${BASE_URL}/users/${profile.value.user_id}/following`, { 
    headers: { 'Authorization': `Bearer ${authToken.value}` } 
  });
   if (data.value && Array.isArray(data.value.following)) {
    following.value = data.value.following;
  }
};

// --- Navigasi Tab ---
const activeTabClass = 'text-black border-b-2 border-black';
const inactiveTabClass = 'text-zinc-400';

</script>

<template>
  <section class="absolute top-0 right-0 w-[calc(100%-250px)] py-10">
    
    <div v-if="pending" class="text-center py-20">
      <Icon name="line-md:loading-loop" class="w-12 h-12 text-gray-500" />
    </div>

    <div v-else-if="error" class="text-center py-20 px-4">
      <h2 class="text-xl font-semibold text-red-500">Oops, gagal memuat profil.</h2>
      <p class="text-gray-600">{{ error }}</p>
      <button @click="router.back()" class="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg">Kembali</button>
    </div>

    <template v-else-if="profile">
      <section class="w-full max-w-3xl mx-auto flex flex-col md:flex-row items-center justify-center px-4">
        <div class="w-full md:w-1/4 flex justify-center mb-4 md:mb-0">
          <div class="relative">
            <img 
              class="w-24 h-24 md:w-36 md:h-36 rounded-full object-cover border-4 border-white shadow-lg" 
              :src="profile.profile_picture_url" 
              alt="Profile Picture" 
            />
            <div 
              v-if="profile.has_story" 
              class="absolute top-0 left-0 w-full h-full rounded-full border-[3px] border-pink-500 pointer-events-none"
            ></div>
          </div>
        </div>

        <div class="w-full md:w-3/4 md:pl-8 space-y-4">
          <div class="flex flex-col md:flex-row items-center space-y-4 md:space-y-0 md:space-x-4">
            <h1 class="text-2xl font-light text-gray-700">{{ profile.username }}</h1>
            
            <div class="flex space-x-2">
              <button 
                v-if="!isMe"
                @click="handleFollowToggle"
                :class="[
                  'px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors',
                  profile.is_following 
                    ? 'bg-gray-200 text-black hover:bg-gray-300' 
                    : 'bg-blue-500 text-white hover:bg-blue-600'
                ]"
              >
                {{ profile.is_following ? 'Mengikuti' : 'Ikuti' }}
              </button>
              <button v-if="!isMe" class="px-4 py-1.5 rounded-lg text-sm font-semibold bg-gray-200 hover:bg-gray-300">
                Kirim Pesan
              </button>
              
              <NuxtLink v-if="isMe" to="/account/edit" class="px-4 py-1.5 rounded-lg text-sm font-semibold bg-gray-200 hover:bg-gray-300">
                Edit Profil
              </NuxtLink>
              <NuxtLink to="/account/edit" v-if="isMe">
                <Icon name="ion:settings-outline" class="w-6 h-6 cursor-pointer" />
              </NuxtLink>
            </div>
          </div>
          
          <div class="flex items-center justify-center md:justify-start space-x-8">
            <div>
              <span class="font-semibold">{{ profile.posts_count }}</span> kiriman
            </div>
            <div @click="openFollowersModal" class="cursor-pointer">
              <span class="font-semibold">{{ profile.followers_count }}</span> pengikut
            </div>
            <div @click="openFollowingModal" class="cursor-pointer">
              <span class="font-semibold">{{ profile.following_count }}</span> diikuti
            </div>
          </div>

          <div class="text-center md:text-left">
            <h2 class="font-semibold">{{ profile.full_name }}</h2>
            <p class="text-gray-700 whitespace-pre-line">{{ profile.bio }}</p>
            <a v-if="profile.website_url" :href="profile.website_url" target="_blank" class="text-blue-900 font-semibold">
              {{ profile.website_url }}
            </a>
          </div>
        </div>
      </section>

      <section class="flex flex-col items-center justify-center pt-12">
        <div class="w-full max-w-3xl mx-auto mt-10 px-4">
          <div class="relative flex justify-around rounded-lg p-2">
            <button
              @click="activeTab = 'posts'"
              :class="[activeTab === 'posts' ? activeTabClass : inactiveTabClass]"
              class="relative flex-1 py-2 rounded-md text-center font-semibold"
            >
              Post
            </button>
            <button
              @click="activeTab = 'saved'"
              :class="[activeTab === 'saved' ? activeTabClass : inactiveTabClass]"
              class="relative flex-1 py-2 rounded-md text-center font-semibold"
            >
              Saved
            </button>
            <button
              @click="activeTab = 'tagged'"
              :class="[activeTab === 'tagged' ? activeTabClass : inactiveTabClass]"
              class="relative flex-1 py-2 rounded-md text-center font-semibold"
            >
              Tagged
            </button>

            <div
              class="absolute bottom-1 h-[2px] w-1/3 z-10 bg-black rounded-full transition-all duration-300"
              :style="{ left: activeTab === 'posts' ? '0%' : activeTab === 'saved' ? '33.33%' : '66.66%' }"
            ></div>
            <div class="absolute bottom-1 border w-full"></div>
          </div>
        </div>

        <div class="w-full max-w-3xl mx-auto px-4">
          <div v-if="activeTab === 'posts'">
            <div v-if="profile.posts && profile.posts.length > 0" class="grid grid-cols-3 gap-1 mt-4">
              <div
                v-for="post in profile.posts"
                :key="post.post_id"
                class="relative cursor-pointer aspect-square"
              >
                <nuxt-link to="#"> <img class="w-full h-full object-cover" :src="post.media_url" />
                  
                  <div
                    class="absolute top-0 right-0 w-full h-full bg-black bg-opacity-30 flex items-center justify-center space-x-6 z-10 opacity-0 hover:opacity-100 transition-opacity"
                  >
                    <div class="flex items-center justify-center text-lg text-white font-semibold">
                      <Icon class="w-5 h-5 mr-1.5" name="ion:heart" /> {{ post.likes_count }}
                    </div>
                    <div class="flex items-center justify-center text-lg text-white font-semibold">
                      <Icon class="w-5 h-5 mr-1.5" name="ion:chatbubble" /> {{ post.comments_count }}
                    </div>
                  </div>

                  <Icon
                    v-if="post.is_video"
                    class="absolute top-2 right-2 w-5 h-5 text-white drop-shadow-lg"
                    name="ion:play"
                  />
                  </nuxt-link>
              </div>
            </div>
            <div v-else class="text-center py-16 text-gray-500">
              <h3 class="text-2xl font-semibold">Belum Ada Postingan</h3>
            </div>
          </div>
          
          <div v-if="activeTab === 'saved'" class="text-center py-16 text-gray-500">
            <h3 class="text-2xl font-semibold">Postingan Disimpan</h3>
            <p>Fitur ini belum diimplementasikan.</p>
          </div>
          <div v-if="activeTab === 'tagged'" class="text-center py-16 text-gray-500">
            <h3 class="text-2xl font-semibold">Postingan Ditandai</h3>
            <p>Fitur ini belum diimplementasikan.</p>
          </div>
        </div>
      </section>

    </template>
  </section>
</template>