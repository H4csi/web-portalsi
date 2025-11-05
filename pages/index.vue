<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50 p-6 md:p-12">
    
    <div class="hidden lg:flex items-center justify-end w-full max-w-lg h-[650px] mr-12"> 
      <img
        src="/foto/portal si login.png"
        alt="PortalSI Login Promo"
        class="rounded-xl object-contain h-full w-full" 
        onerror="this.onerror=null;this.src='https://placehold.co/400x600/1E40AF/FFFFFF?text=PortalSI+Image+Promo';"
      />
    </div>

    <div class="w-full max-w-md">
      <div class="p-8 space-y-6 bg-white border border-gray-200 rounded-xl shadow-xl">
        <h2 class="text-4xl font-extrabold text-center text-gray-900 font-serif">
          PortalSI
        </h2>
        <form class="space-y-4" @submit.prevent="handleLogin">
          <div>
            <label for="login" class="block text-sm font-medium text-gray-700">
              Email atau Username
            </label>
            <input 
              v-model="formData.login" 
              id="login" 
              type="text" 
              required 
              class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" 
              placeholder="Email atau Username Anda"
            />
          </div>
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input 
              v-model="formData.password" 
              id="password" 
              type="password" 
              required 
              class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" 
              placeholder="Password Anda"
            />
          </div>
          <button 
            type="submit" 
            :disabled="isLoading"
            class="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 transition-all duration-200"
          >
            {{ isLoading ? 'Memproses...' : 'Masuk' }}
          </button>
          <div v-if="message" class="text-sm text-center text-red-600">
            {{ message }}
          </div>
          <div class="text-sm text-center">
            <NuxtLink to="/auth/forgot-password" class="font-medium text-blue-600 hover:text-blue-500">
              Lupa password?
            </NuxtLink>
          </div>
        </form>
      </div>
      
      <div class="p-4 mt-4 text-center text-sm bg-white border border-gray-200 rounded-xl shadow-sm">
        Tidak punya akun? 
        <NuxtLink to="/auth/register" class="font-medium text-blue-600 hover:text-blue-500">
          Daftar
        </NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRouter, useFetch, useCookie } from '#app';

definePageMeta({
  layout: false 
});

const router = useRouter();
const authToken = useCookie('authToken', {
  maxAge: 60 * 60 * 24 * 7 // 7 hari
});
const BASE_URL = 'https://api-new.portalsi.com/api';

const formData = ref({
  login: '',
  password: ''
});
const message = ref('');
const isLoading = ref(false);

const handleLogin = async () => {
  isLoading.value = true;
  message.value = '';
  try {
    const { data, error } = await useFetch(`${BASE_URL}/login`, {
      method: 'POST',
      body: formData.value
    });

    if (error.value) {
      message.value = error.value.data?.message || 'Login gagal. Periksa kembali data Anda.';
    } else {
      const token = data.value.token; 
      authToken.value = token;
      // Gunakan window.location.href untuk memastikan full page refresh ke beranda setelah login sukses
      window.location.href = '/home/home'; 
      // return; // Hentikan eksekusi router.push
    }
  } catch (err) {
    message.value = 'Tidak dapat terhubung ke server. Coba lagi nanti.';
    console.error('Error di handleLogin:', err);
  } finally {
    isLoading.value = false;
  }
};

// Logika Refresh Penuh (Wajib Dilakukan di Sisi Browser)
onMounted(() => {
    // Mengecek apakah browser mendukung History API dan apakah ini adalah halaman pertama yang dimuat
    if (window.performance && window.performance.navigation.type === 1) {
        // Jika ini adalah refresh penuh (akses domain langsung atau F5), tidak perlu refresh lagi
        return;
    }

    // Jika ini adalah navigasi klien (misal dari logout di home.vue), kita paksa hard reload.
    // Tambahkan flag untuk menghindari refresh berulang
    if (sessionStorage.getItem('should_refresh_login') === 'true') {
        sessionStorage.removeItem('should_refresh_login');
        // Force hard refresh (Ctrl+Shift+R equivalent)
        window.location.reload(true); 
    }
});

</script>

---

### 3. Perubahan Logika Logout di `pages/home/home.vue`

Untuk memastikan `home.vue` memicu *full refresh* saat *logout*, kita harus memberitahu browser bahwa halaman *login* berikutnya harus di-*refresh* total.

**Kode `pages/home/home.vue` (Bagian `handleLogoutConfirmed`):**

```vue
// ... (Kode di atas tidak berubah)

// --- LOGIKA BARU: LOGOUT/ALIHKAN AKUN ---
const handleLogout = async () => {
    // Tampilkan modal custom
    showLogoutModal.value = true; 
};

const handleLogoutConfirmed = async () => {
    showLogoutModal.value = false; // Tutup modal
    
    // Proses Logout
    try {
        await useFetch(`${BASE_URL}/logout`, { 
            method: 'POST', 
            headers: { 'Authorization': `Bearer ${authToken.value}` } 
        });
    } catch (e) {
        console.error("Logout API failed, proceeding with local logout:", e);
    } finally {
        // 1. Hapus token di cookies secara lokal
        authToken.value = null; 
        
        // 2. SET FLAG untuk memberitahu halaman login agar melakukan hard refresh
        sessionStorage.setItem('should_refresh_login', 'true'); 
        
        // 3. Arahkan ke halaman login
        // Menggunakan window.location.href untuk memicu navigasi penuh, 
        // yang akan diintersepsi oleh logic onMounted di index.vue
        window.location.href = '/'; 
    }
};

// ... (Sisa kode di bawah tidak berubah)