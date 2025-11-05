<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="w-full max-w-md">
      <div class="p-8 space-y-6 bg-white border border-gray-200 rounded-lg shadow-sm">
        <h2 class="text-2xl font-bold text-center text-gray-900">
          Lupa Password
        </h2>
        <p class="text-center text-sm text-gray-600">
          Masukkan email Anda. Kami akan mengirimkan link untuk reset password.
        </p>
        <form class="space-y-4" @submit.prevent="handleForgotPassword">
          <div>
            <label for="email" class="block text-sm font-medium text-gray-700">Email</label>
            <input v-model="email" id="email" type="email" required class="w-full px-3 py-2 mt-1 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500" placeholder="Alamat Email"/>
          </div>
          <button 
            type="submit" 
            :disabled="isLoading"
            class="w-full px-4 py-2 font-medium text-white bg-blue-600 rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
          >
            {{ isLoading ? 'Mengirim...' : 'Kirim Link Reset' }}
          </button>
          <div v-if="message" :class="isError ? 'text-red-600' : 'text-green-600'" class="text-sm text-center">
            {{ message }}
          </div>
        </form>
      </div>
      <div class="p-4 mt-4 text-center text-sm bg-white border border-gray-200 rounded-lg shadow-sm">
        <NuxtLink to="/" class="font-medium text-blue-600 hover:text-blue-500">
  Kembali ke Login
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

const email = ref('');
const message = ref('');
const isError = ref(false);
const isLoading = ref(false);

const handleForgotPassword = async () => {
  isLoading.value = true;
  message.value = '';
  isError.value = false;

  try {
    const { data, error } = await useFetch(`${BASE_URL}/forgot-password`, {
      method: 'POST',
      body: { email: email.value }
    });

    if (error.value) {
      isError.value = true;
      message.value = error.value.data?.message || 'Gagal mengirim email. Coba lagi.';
    } else {
      // --- INI LOGIKA BARU YANG PENTING ---
      // 2. Tentukan pesan sukses
      const pesanSukses = 'Link reset password telah dikirim ke email Anda (jika terdaftar).';
      
      // 3. Pindahkan pengguna ke halaman /auth/success sambil "melempar" pesan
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