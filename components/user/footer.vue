<template>
  <section class="flex items-center justify-center">
    <div class="mt-7 text-zinc-700 flex flex-col items-center justify-center">
      <div class="flex flex-wrap">
        <div
          class="flex items-center text-sm"
          v-for="footer in footer"
          :key="name"
        >
          <a class="mr-4" :href="footer.url">{{ footer.name }}</a>
        </div>
      </div>
      <p class="text-sm mt-4">&copy; 2025 PORTALSI FROM ALKHAWARIZMI</p>
    </div>
  </section>
</template>

<script setup>
// Data Footer
const footer = [
  { name: "Khawarizmi", url: "#" },
  { name: "Tentang", url: "#" },
  { name: "Blog", url: "#" },
  { name: "Pekerjaan", url: "#" },
  { name: "Bantuan", url: "#" },
  { name: "API", url: "#" },
  { name: "Privasi", url: "#" },
  { name: "Ketentuan", url: "#" },
  { name: "Lokasi", url: "#" },
  { name: "Pers", url: "#" },
  { name: "Bahasa", url: "#" },
  { name: "Verifikasi Khawarizmi", url: "#" },
];
</script>
