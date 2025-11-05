<script setup>
definePageMeta({ layout: "flat" });

import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";
import { useRouter, useRoute } from "#app"; 
import { Swiper, SwiperSlide } from "swiper/vue";
import "swiper/css";
import { Navigation } from "swiper/modules";
// --- KEMBALIKAN useFetch ---
import { useFetch } from '#app'; 

const router = useRouter();
const route = useRoute();
const modules = [Navigation];

// --- 1. LOGIKA API & STATE ---
const BASE_URL = 'https://api-new.portalsi.com/api';
const authToken = useCookie('authToken');
// const userId = route.params.id; // Kita ganti jadi username
const storyData = ref({ user: {}, slides: [] }); 
const pending = ref(true);
const fetchError = ref(null);

// --- 2. LOGIKA TIMER CANGGIH (ADAPTED FOR VUE 3) ---
const swiperInstance = ref(null);
const TIMER_DURATION = 5000; 
let timerId = null;
let startTimestamp = 0;
let remaining = TIMER_DURATION;
const isPlaying = ref(true);
const activeStoryIndex = ref(0);

// Fungsi format tanggal
const formatStoryDate = (dateString) => {
  if (!dateString) return 'Baru saja';
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now - date) / 1000);

  if (diffInSeconds < 60) return `${diffInSeconds}d`; // Detik
  const diffInMinutes = Math.floor(diffInSeconds / 60);
  if (diffInMinutes < 60) return `${diffInMinutes}m`; // Menit
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}j`; // Jam
  
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}h`; // Hari
};

const clearTimer = () => { clearTimeout(timerId); };
const setTransformNoTransition = (el, value) => { 
    if (el) {
        el.style.transition = 'none';
        el.style.transform = value;
    }
};
const setTransition = (el, dur) => { 
    if (el) {
        el.style.transition = `transform ${dur}ms linear`;
    }
};

// Fungsi Helper Aman untuk Play Video
const safelyPlayVideo = (videoElement) => {
    if (videoElement && videoElement.play) {
        const playPromise = videoElement.play();
        if (playPromise !== undefined) {
            playPromise.then(() => {}).catch(error => {});
        }
    }
};


const startAnimation = (duration = TIMER_DURATION) => {
  const timerEl = document.querySelector(`.story-progress-bar-${activeStoryIndex.value}`);
  if (!timerEl || !swiperInstance.value || !isPlaying.value) return; 
  
  clearTimer();
  setTransformNoTransition(timerEl, "translateX(-100%)");
  
  const currentVideo = swiperInstance.value.slides[activeStoryIndex.value]?.querySelector('video');
  if (currentVideo) {
      currentVideo.muted = true; 
      safelyPlayVideo(currentVideo);
  }

  nextTick(() => {
    setTransition(timerEl, duration);
    startTimestamp = performance.now();
    remaining = duration;
    timerEl.style.transform = "translateX(0)";
  });
  
  timerId = setTimeout(() => {
    timerId = null;
    if (!swiperInstance.value) return;
    
    if (swiperInstance.value.isEnd) {
      router.push('/home/home'); 
    } else {
      swiperInstance.value.slideNext();
    }
  }, duration);
};


const onSlideChanged = (swiper) => {
  activeStoryIndex.value = swiper.activeIndex;
  
  clearTimer();
  document.querySelectorAll('.story-progress-bar').forEach((el, index) => {
      if (index < swiper.activeIndex) {
          setTransformNoTransition(el, "translateX(0)"); 
      } else {
          setTransformNoTransition(el, "translateX(-100%)"); 
      }
  });

  remaining = TIMER_DURATION;
  startTimestamp = 0;

  if (isPlaying.value) {
    setTimeout(() => {
      startAnimation(TIMER_DURATION);
    }, 80);
  }
};

const pauseAnimation = () => {
  const timerEl = document.querySelector(`.story-progress-bar-${activeStoryIndex.value}`);
  if (!timerEl) return;
  clearTimer();
  const elapsed = performance.now() - startTimestamp;
  remaining = Math.max(0, remaining - elapsed);
  
  const computed = getComputedStyle(timerEl);
  const transformValue = computed.transform;
  
  if (transformValue && transformValue !== 'none') {
      setTransformNoTransition(timerEl, transformValue);
  }
  
  const currentVideo = swiperInstance.value.slides[activeStoryIndex.value]?.querySelector('video');
  if (currentVideo) currentVideo.pause();
};

const resumeAnimation = () => {
  const timerEl = document.querySelector(`.story-progress-bar-${activeStoryIndex.value}`);
  if (!timerEl || remaining <= 0) return;
  
  const currentVideo = swiperInstance.value.slides[activeStoryIndex.value]?.querySelector('video');
  if (currentVideo) safelyPlayVideo(currentVideo);

  requestAnimationFrame(() => {
    setTransition(timerEl, remaining);
    startTimestamp = performance.now();
    timerEl.style.transform = "translateX(0)";
  });
  
  timerId = setTimeout(() => {
    timerId = null;
    if (!swiperInstance.value) return;
    if (swiperInstance.value.isEnd) router.push('/home/home');
    else swiperInstance.value.slideNext();
  }, remaining);
};


// --- 3. KONTROL SWIPER & EVENT ---
function onSwiper(swiper) {
  swiperInstance.value = swiper;
  swiper.off && swiper.off('slideChange', onSlideChanged);
  swiper.on && swiper.on('slideChange', onSlideChanged);
}

function slideNext() {
  if (!swiperInstance.value) return;
  if (swiperInstance.value.isEnd) {
       router.push('/home/home');
  } else {
      swiperInstance.value.slideNext();
  }
}
function slidePrev() {
  if (!swiperInstance.value) return;
  swiperInstance.value.slidePrev();
}

function playToggle() {
  if (!isPlaying.value) {
    isPlaying.value = true;
    resumeAnimation();
  }
}
function pauseToggle() {
  if (isPlaying.value) {
    isPlaying.value = false;
    pauseAnimation();
  }
}

// =================================================================
// --- LOGIKA FETCH ONMOUNTED (INI YANG BENAR) ---
// =================================================================
onMounted(async () => {
  pending.value = true;
  // 'id' di sini adalah username (cth: "itshamzah")
  const currentUsername = route.params.id; 
  const cacheBuster = `cb=${Date.now()}`; 
  
  try {
    // Memanggil API yang benar (sesuai dokumentasi awal)
    const { data, error } = await useFetch(`${BASE_URL}/stories/feed/user/${currentUsername}?${cacheBuster}`, {
        headers: { 'Authorization': `Bearer ${authToken.value}` }
    });
    
    // Check for API error 404
    if (error.value && error.value.statusCode === 404) {
        fetchError.value = { message: `Pengguna ${currentUsername} tidak ditemukan. (404 Error)` };
        return; 
    }
    // Check untuk Error 500 (API Crash)
    if (error.value) throw error.value;

    let slides = [];
    let userData = {};

    if (data.value) {
        // Cek 'stories' array
        // Berdasarkan debug, API ini mengembalikan array 'stories' yang flat
        if (Array.isArray(data.value.stories)) {
            slides = data.value.stories;
        }

        // Cek 'user' object (jika API memberikannya di root)
        if (data.value.user && data.value.user.username) {
            userData = data.value.user;
        } 
        // Fallback: Ambil user dari slide pertama (jika ada)
        else if (slides.length > 0 && slides[0].user) {
            userData = slides[0].user;
        } 
        // Fallback terakhir: Buat user dummy (jika tidak ada info user)
        else {
             userData = { username: `${currentUsername}`, profile_picture_url: '' };
        }
    }
    
    // Periksa jika slides benar-benar kosong
    if (slides.length === 0) {
      // Ini BUKAN error, tapi memang tidak ada story
      fetchError.value = { message: `Pengguna "${currentUsername}" tidak memiliki story saat ini.` };
      // Kita set data user agar halaman 'tidak ada story' tetap menampilkan nama
      storyData.value = { user: userData, slides: [] };
      return; // Hentikan di sini
    }
    
    storyData.value = { user: userData, slides: slides };

  } catch (err) {
    console.error(`❌ Gagal mengambil story (User: ${currentUsername}):`, err);
    // Tangani Error 500
    if (err.statusCode === 500) {
      fetchError.value = { message: `API Server Error (500) saat mengambil story. Cek backend.`};
    } else {
      fetchError.value = { message: `Gagal memuat story: ${err.message || 'Respons API tidak valid.'}` };
    }
  } finally {
    pending.value = false;
    
    await nextTick();
    if (!fetchError.value && storyData.value.slides.length > 0 && swiperInstance.value && isPlaying.value) {
        // Panggil onSlideChanged secara manual untuk slide pertama
        onSlideChanged(swiperInstance.value);
    }
  }
});

// Bersihkan timer sebelum komponen dihancurkan
onBeforeUnmount(() => {
  clearTimer();
  const currentVideo = swiperInstance.value?.slides[activeStoryIndex.value]?.querySelector('video');
  if (currentVideo) currentVideo.pause();
  
  if (swiperInstance.value && swiperInstance.value.off) {
    swiperInstance.value.off('slideChange', onSlideChanged);
  }
});
</script>

<template>
  <section
    class="relative w-screen h-screen bg-black flex items-center justify-center overflow-hidden"
  >
    <div class="absolute top-4 left-7 text-white text-2xl font-semibold z-10">PortalSi</div>
    <nuxt-link to="/home/home" class="absolute top-4 right-7 text-white cursor-pointer z-10">
      <Icon class="w-10 h-10 mt-1 cursor-pointer hover:text-zinc-400 transition" name="ion:close-outline" />
    </nuxt-link>

    <div v-if="pending" class="w-[320px] h-[96vh] bg-neutral-900 rounded-2xl animate-pulse"></div>

    <div v-else-if="fetchError" class="text-white text-center">
      <h2>Oops, gagal memuat story.</h2>
      <p>{{ fetchError.message }}</p>
      <nuxt-link to="/home/home" class="text-blue-400">Kembali ke Beranda</nuxt-link>
    </div>
    
    <div v-else-if="!storyData || !storyData.slides || storyData.slides.length === 0" class="text-white text-center">
      <h2>Pengguna ini tidak memiliki story.</h2>
      <nuxt-link to="/home/home" class="text-blue-400">Kembali ke Beranda</nuxt-link>
    </div>

    <div v-else class="w-full h-full flex items-center justify-center">
      <div class="flex items-center justify-center transition-all duration-500 ease-in-out">
        <swiper
          @swiper="onSwiper"
          :modules="modules"
          :slides-per-view="1"
          :centered-slides="true"
          class="relative w-[320px] h-[96vh] bg-neutral-900 rounded-2xl overflow-hidden shadow-2xl"
          @click.stop="isPlaying ? pauseToggle() : playToggle()"
        >
          <swiper-slide v-for="(slide, index) in storyData.slides" :key="slide.story_id || index">
            
            <video 
              v-if="slide.type === 'video'" 
              :src="slide.media_url" 
              autoplay 
              muted
              playsinline
              class="object-cover w-full h-full"
            ></video>
            
            <img 
              v-else-if="slide.type === 'image'" 
              :src="slide.media_url" 
              class="object-cover w-full h-full" 
            />
            
             <div v-else class="w-full h-full grid place-items-center bg-gray-800">
                <p class="text-white text-center p-4">Tipe media tidak didukung: {{ slide.type }}</p>
             </div>

          </swiper-slide>

          <div class="absolute z-10 top-0 w-full px-4 pt-4">
            
            <div v-if="storyData.slides.length > 0" class="flex space-x-1 mb-2">
                <div 
                    v-for="(slide, index) in storyData.slides" 
                    :key="'progress-' + (slide.story_id || index)" 
                    class="relative h-0.5 flex-1 overflow-hidden rounded-full"
                >
                    <div class="w-full h-full bg-white opacity-50 absolute"></div>
                    <div 
                        :class="['story-progress-bar', `story-progress-bar-${index}`, { 'finished': index < activeStoryIndex }]"
                        :style="activeStoryIndex === index && !isPlaying ? { transform: 'none', transition: 'none' } : {}"
                    ></div>
                </div>
            </div>


            <div class="flex items-center justify-between mt-2">
              <div class="flex items-center space-x-2">
                <img :src="storyData.user?.profile_picture_url" class="w-8 h-8 rounded-full object-cover" />
                <div class="flex items-center justify-center space-x-3">
                  <h2 class="text-sm font-medium text-white">{{ storyData.user?.username }}</h2>
                  <p class="text-sm text-neutral-500">
                    {{ storyData.slides[activeStoryIndex]?.created_at ? formatStoryDate(storyData.slides[activeStoryIndex].created_at) : 'Baru Saja' }}
                  </p>
                </div>
              </div>
              <div class="flex justify-center space-x-3">
                <div class="relative w-5">
                  <Icon @click.stop="pauseToggle" :class="isPlaying ? '' : 'hidden'" class="absolute text-2xl text-white cursor-pointer" name="ion:pause" />
                  <Icon @click.stop="playToggle" :class="isPlaying ? 'hidden' : ''" class="absolute text-2xl text-white cursor-pointer" name="ion:play" />
                </div>
                <Icon class="text-2xl text-white cursor-pointer" name="ion:ellipsis-vertical" />
              </div>
            </div>
          </div>

          <div class="absolute z-10 bottom-0 w-full px-4 pb-4">
            <div class="flex items-center justify-between">
              <div class="flex items-center px-5 py-3 border border-neutral-600 rounded-full flex-grow mr-3">
                <input type="text" :placeholder="`Balas Kepada ${storyData.user?.username}`" class="flex-1 bg-transparent outline-none text-sm text-white placeholder-neutral-500" />
              </div>
              <div class="flex items-center space-x-3 text-2xl text-white cursor-pointer">
                <Icon name="ion:heart-outline" />
                <Icon name="ion:paper-plane" />
              </div>
            </div>
          </div>
        </swiper>
      </div>
    </div>

    <div @click.stop="slidePrev" class="absolute z-10 w-8 h-8 flex items-center justify-center rounded-full left-[10%] lg:left-[30%]">
      <Icon name="ion:chevron-back-circle" class="w-8 h-8 text-white bg-neutral-800 rounded-full cursor-pointer transition hover:bg-neutral-600"/>
    </div>
    <div @click.stop="slideNext" class="absolute z-10 w-8 h-8 flex items-center justify-center rounded-full right-[10%] lg:right-[30%]">
      <Icon name="ion:chevron-forward-circle" class="w-8 h-8 text-white bg-neutral-800 rounded-full cursor-pointer transition hover:bg-neutral-600" />
    </div>
  </section>
</template>

<style scoped>
/* Progress bar styling yang benar */
.story-progress-bar {
  position: absolute;
  top: 0;
  left: 0;
  height: 100%;
  width: 100%;
  transform-origin: left;
  transform: translateX(-100%);
  background-color: white; /* Bar warna putih yang berjalan */
}
/* Style untuk bar yang sudah selesai */
.story-progress-bar.finished {
    transform: translateX(0) !important;
    transition: none !important;
}
</style>