<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="w-full max-w-md">
      <div class="p-8 space-y-6 bg-white border border-gray-200 rounded-lg shadow-sm">
        <h2 class="text-2xl font-bold text-center text-gray-900">
          Daftar PortalSI
        </h2>
        <p class="text-center text-sm text-gray-600">
          Daftar untuk melihat foto dan video dari teman Anda.
        </p>
        <form class="space-y-4" @submit.prevent="handleRegister">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
            <input v-model="formData.email" id="email" type="email" required class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Alamat Email"/>
          </div>
          <div>
            <label for="full_name" class="block text-sm font-medium text-gray-700">Nama Lengkap</label>
            <input v-model="formData.full_name" id="full_name" type="text" required class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Nama Lengkap"/>
          </div>
          <div>
            <label for="username" class="block text-sm font-medium text-gray-700">Username</label>
            <input v-model="formData.username" id="username" type="text" required class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Username"/>
          </div>
          <div>
            <label for="password" class="block text-sm font-medium text-gray-700">Password</label>
            <input v-model="formData.password" id="password" type="password" required class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Password"/>
          </div>
          <button 
            type="submit" 
            :disabled="isLoading"
            class="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {{ isLoading ? 'Mendaftar...' : 'Daftar' }}
          </button>
          <div v-if="message" :class="isError ? 'text-red-600' : 'text-green-600'" class="text-sm text-center">
            {{ message }}
          </div>
        </form>
      </div>
      <div class="p-4 mt-4 text-center text-sm bg-white border border-gray-200 rounded-lg shadow-sm">
        Punya akun? 
        <NuxtLink to="/" class="font-medium text-blue-600 hover:text-blue-500">
  Masuk
</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';

definePageMeta({ layout: false });

// 1. Dapatkan router untuk pindah halaman
const router = useRouter();

const BASE_URL = 'https://api-new.portalsi.com/api';

const formData = ref({
  username: '',
  full_name: '',
  email: '',
  password: ''
});

const message = ref('');
const isError = ref(false);
const isLoading = ref(false);

const handleRegister = async () => {
  isLoading.value = true;
  message.value = '';
  isError.value = false;

  try {
    const { data, error } = await useFetch(`${BASE_URL}/register`, {
      method: 'POST',
      body: formData.value
    });

    if (error.value) {
      isError.value = true;
      message.value = error.value.data?.message || 'Registrasi gagal. Coba lagi.';
    } else {
      // --- INI LOGIKA BARU YANG PENTING ---
      // 2. Tentukan pesan sukses
      const pesanSukses = 'Pendaftaran berhasil! Silakan cek email Anda untuk verifikasi.';
      
      // 3. Pindahkan pengguna ke halaman /auth/success
      await router.push(`/auth/success?message=${encodeURIComponent(pesanSukses)}`);
      // ------------------------------------
    }

  } catch (err) {
    isError.value = true;
    message.value = 'Tidak dapat terhubung ke server. Coba lagi nanti.';
  } finally {
    isLoading.value = false;
  }
};
</script>