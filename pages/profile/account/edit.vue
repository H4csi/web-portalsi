<script setup>
import { ref } from 'vue';
import { useFetch, useRouter } from '#app';

// --- STATE ---
const BASE_URL = 'https://api-new.portalsi.com/api';
const authToken = useCookie('authToken');
const router = useRouter();

// State untuk Ganti Password
const current_password = ref('');
const new_password = ref('');
const new_password_confirmation = ref('');
const passwordMessage = ref('');
const passwordError = ref(false);
const passwordLoading = ref(false);

// State untuk Hapus Akun
const deleteLoading = ref(false);

// --- FUNGSI GANTI PASSWORD ---
const handleChangePassword = async () => {
  passwordLoading.value = true;
  passwordMessage.value = '';
  passwordError.value = false;

  if (new_password.value !== new_password_confirmation.value) {
    passwordMessage.value = 'Password baru tidak cocok.';
    passwordError.value = true;
    passwordLoading.value = false;
    return;
  }

  try {
    const { error } = await useFetch(`${BASE_URL}/account/password`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${authToken.value}`, 'Accept': 'application/json' },
      body: {
        current_password: current_password.value,
        new_password: new_password.value
      }
    });

    if (error.value) throw error.value;

    // Sukses
    passwordMessage.value = 'Password berhasil diperbarui!';
    passwordError.value = false;
    current_password.value = '';
    new_password.value = '';
    new_password_confirmation.value = '';

  } catch (err) {
    console.error("Gagal ganti password:", err);
    passwordMessage.value = err.data?.message || err.message || 'Terjadi kesalahan.';
    passwordError.value = true;
  } finally {
    passwordLoading.value = false;
  }
};

// --- FUNGSI HAPUS AKUN ---
const handleDeleteAccount = async () => {
  if (!confirm('PERINGATAN!\nApakah Anda benar-benar yakin ingin menghapus akun Anda? Aksi ini tidak dapat dibatalkan.')) {
    return;
  }
  if (!confirm('KONFIRMASI TERAKHIR:\nSemua data, postingan, dan komentar Anda akan dihapus permanen. Lanjutkan?')) {
    return;
  }

  deleteLoading.value = true;
  try {
    const { error } = await useFetch(`${BASE_URL}/account/delete`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${authToken.value}` }
    });

    if (error.value) throw error.value;

    // Sukses
    alert('Akun Anda telah berhasil dihapus.');
    authToken.value = null; // Hapus token
    router.push('/'); // Redirect ke login

  } catch (err) {
    console.error("Gagal hapus akun:", err);
    alert('Gagal menghapus akun: ' + (err.data?.message || err.message));
  } finally {
    deleteLoading.value = false;
  }
};

</script>

<template>
  <section class="absolute top-0 right-0 w-[calc(100%-250px)] py-10">
    <div class="max-w-xl mx-auto px-4 space-y-10">
      
      <div class="bg-white p-6 rounded-lg shadow-sm border">
        <h2 class="text-xl font-semibold mb-4">Ganti Password</h2>
        <div class="space-y-4">
          <div>
            <label for="current_pass" class="block text-sm font-medium text-gray-700">Password Saat Ini</label>
            <input 
              v-model="current_password" 
              type="password" 
              id="current_pass" 
              class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label for="new_pass" class="block text-sm font-medium text-gray-700">Password Baru</label>
            <input 
              v-model="new_password" 
              type="password" 
              id="new_pass" 
              class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <div>
            <label for="confirm_pass" class="block text-sm font-medium text-gray-700">Konfirmasi Password Baru</label>
            <input 
              v-model="new_password_confirmation" 
              type="password" 
              id="confirm_pass" 
              class="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          
          <button 
            @click="handleChangePassword"
            :disabled="passwordLoading"
            class="w-full px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg shadow-sm hover:bg-blue-600 disabled:opacity-50"
          >
            <span v-if="passwordLoading">Menyimpan...</span>
            <span v-else>Simpan Password</span>
          </button>

          <div v-if="passwordMessage" :class="passwordError ? 'text-red-500' : 'text-green-500'" class="text-sm text-center">
            {{ passwordMessage }}
          </div>
        </div>
      </div>

      <div class="bg-white p-6 rounded-lg shadow-sm border border-red-300">
        <h2 class="text-xl font-semibold mb-2 text-red-600">Zona Berbahaya</h2>
        <p class="text-sm text-gray-600 mb-4">
          Tindakan ini akan menghapus akun Anda secara permanen. Setelah dihapus, tidak ada cara untuk mengembalikannya.
        </p>
        <button 
          @click="handleDeleteAccount"
          :disabled="deleteLoading"
          class="w-full px-4 py-2 bg-red-600 text-white font-semibold rounded-lg shadow-sm hover:bg-red-700 disabled:opacity-50"
        >
          <span v-if="deleteLoading">Menghapus...</span>
          <span v-else>Hapus Akun Saya</span>
        </button>
      </div>

    </div>
  </section>
</template>