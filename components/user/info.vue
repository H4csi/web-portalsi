<script setup>
const alreadyFollow = ref(false);

const Follow = () => {
  alreadyFollow.value = true;
};

const unFollow = () => {
  alreadyFollow.value = false;
};
</script>

<template>
  <section class="w-full h-full flex flex-col items-center py-5 space-y-5">
    <div class="flex items-center space-x-4 py-4 px-4">
      <img
        class="w-36 h-36 rounded-full object-cover"
        src="https://randomuser.me/api/portraits/men/7.jpg"
        alt=""
      />
      <div class="flex flex-col space-y-2">
        <div class="space-y-2">
          <h2 class="text-xl font-bold">fidiansyaah._</h2>
          <p class="text-sm">pidii</p>
        </div>
        <div class="flex space-x-3">
          <p class="text-sm"><span class="font-semibold">5</span> kiriman</p>
          <p class="text-sm"><span class="font-semibold">224</span> pengikut</p>
          <p class="text-sm"><span class="font-semibold">262</span> diikuti</p>
        </div>
        <div class="w-60 h-24">
          <p class="text-sm line-clamp-3">
            Lorem ipsum dolor sit amet, consectetur adipisicing elit. Impedit
            voluptates ex, eaque cum delectus recusandae a? Quasi nostrum
            incidunt vitae, in possimus, tempore aspernatur praesentium earum,
            quidem ipsum quisquam corrupti.
          </p>
          <p class="text-sm text-zinc-700 cursor-pointer">selengkapnya</p>
        </div>
      </div>
    </div>
    <div class="flex space-x-2">
      <button
        @click="Follow()"
        class="py-2 px-2 bg-orange-800 hover:bg-orange-700 active:bg-orange-900 active:text-zinc-400 active:scale-95 duration-300 text-white rounded-xl w-64"
        :class="alreadyFollow ? 'hidden' : ''"
      >
        Ikuti
      </button>
      <button
        @click="unFollow()"
        class="py-2 px-2 bg-stone-800 hover:bg-stone-700 active:bg-stone-900 active:text-zinc-400 active:scale-95 duration-300 text-white rounded-xl w-64"
        :class="alreadyFollow ? '' : 'hidden'"
      >
        Batal Mengikuti
      </button>
      <button
        class="py-2 px-2 bg-stone-800 hover:bg-stone-700 active:bg-stone-900 active:text-zinc-400 active:scale-95 duration-300 text-white rounded-xl w-64"
      >
        Kirim Pesan
      </button>
    </div>
  </section>
</template>
