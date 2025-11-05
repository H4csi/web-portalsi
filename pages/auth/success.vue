<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-50">
    <div class="w-full max-w-md p-8 space-y-6 text-center bg-white border border-gray-200 rounded-lg shadow-sm">
      
      <Icon 
        name="line-md:confirm-circle-to-check-circle-transition" 
        class="w-24 h-24 mx-auto text-green-500" 
      />
      
      <h2 class="text-2xl font-bold text-gray-900">
        Berhasil!
      </h2>
      
      <p class="text-lg text-gray-600">
        {{ message }}
      </p>
      
      <p class="text-sm text-gray-500">
        Anda akan diarahkan ke halaman Login dalam {{ countdown }} detik...
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

// Dapatkan router untuk pindah halaman
const router = useRouter();
// Dapatkan route untuk membaca parameter URL
const route = useRoute();

// Beri tahu Nuxt untuk tidak pakai layout sidebar
definePageMeta({
  layout: false
});

// Ambil 'message' dari URL (e.g., ?message=Pesan Anda di sini)
// Jika tidak ada, tampilkan pesan default.
const message = ref(route.query.message || 'Proses Anda telah berhasil.');

// Untuk hitung mundur
const countdown = ref(3);

// 'onMounted' adalah fungsi yang berjalan otomatis
// TEPAT SETELAH halaman ini berhasil ditampilkan
onMounted(() => {
  
  // Hitung mundur untuk tampilan
  const interval = setInterval(() => {
    countdown.value -= 1;
    if (countdown.value === 0) {
      clearInterval(interval);
    }
  }, 1000); // 1000ms = 1 detik

  // Atur timer untuk pindah halaman setelah 3 detik
  setTimeout(() => {
    router.push('/');
  }, 3000); // 3000ms = 3 detik
});
</script>