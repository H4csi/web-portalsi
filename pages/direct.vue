<script setup>
definePageMeta({
  layout: "direct-view",
});

// Data story
const stories = [
  { name: "you", icon: "material-symbols-light:person-rounded", add: true },
  { name: "zkahant", icon: "material-symbols-light:person-rounded" },
  { name: "alex", icon: "material-symbols-light:person-rounded" },
  { name: "mila", icon: "material-symbols-light:person-rounded" },
  { name: "sarah", icon: "material-symbols-light:person-rounded" },
  { name: "jhon", icon: "material-symbols-light:person-rounded" },
  { name: "lisa", icon: "material-symbols-light:person-rounded" },
  { name: "david", icon: "material-symbols-light:person-rounded" },
  { name: "nina", icon: "material-symbols-light:person-rounded" },
  { name: "amir", icon: "material-symbols-light:person-rounded" },
  { name: "iorioo", icon: "material-symbols-light:person-rounded" },
];
</script>

<template>
  <section
    class="absolute top-0 right-0 w-[calc(100%-90px)] max-h-screen overflow-hidden"
  >
    <!-- CHATLIST -->
    <section class="flex">
      <section class="w-[380px] border-r">
        <div class="px-5 py-8">
          <div class="flex items-center justify-between">
            <div class="flex items-center cursor-pointer">
              <h1 class="text-xl font-semibold mr-1">fidiansyaah._</h1>
              <Icon class="w-5 h-5 mt-1" name="ion:chevron-down" />
            </div>
            <Icon class="w-5 h-5 mt-1" name="ion:create-outline" />
          </div>
          <div class="h-full flex flex-col justify-between">
            <div class="mt-[10px]">
              <div
                class="rounded-md duration-300 h-10 mt-[10px] list-none flex items-center"
              >
                <input
                  class="h-full w-full outline-none border-none rounded-md text-sm font-medium px-5 bg-slate-200"
                  type="text"
                  placeholder="Cari"
                />
              </div>
            </div>
          </div>
        </div>
        <!-- <section class="pl-3 w-full">
          <Swiper
            class=""
            :modules="[Navigation, Pagination]"
            :slides-per-view="4"
            navigation
            :pagination="{ clickable: true }"
          >
            <SwiperSlide v-for="(story, index) in stories" :key="index">
              <div class="w-[92px] flex flex-col items-center space-y-1">
                <a
                  class="block w-[68px] h-[68px] p-1 rounded-full bg-gray-500"
                  href="#"
                >
                  <Icon
                    class="h-full w-full rounded-full object-cover"
                    :name="story.icon"
                  />
                </a>
                <a href="#">{{ story.name }}</a>
              </div>
            </SwiperSlide>
          </Swiper>
        </section> -->
        <section>
          <div>
            <div class="flex items-center justify-between my-5 text-sm px-5">
              <p class="text-lg font-semibold">Pesan</p>
              <a class="text-base text-zinc-700" href="">Permintaan</a>
            </div>
            <div class="h-[25.7rem] overflow-y-auto px-1">
              <div
                class="flex items-center justify-between mb-1 px-4 cursor-pointer hover:bg-slate-200 rounded-md"
                v-for="user in stories"
                :key="user.name"
              >
                <div class="flex items-center justify-center my-1">
                  <div class="flex items-center p-1">
                    <a
                      class="block w-12 h-12 p-1 rounded-full bg-white"
                      href="#"
                    >
                      <Icon
                        class="h-full w-full rounded-full object-cover"
                        :name="user.icon"
                      />
                    </a>
                  </div>
                  <div class="w-64 px-1 flex flex-col justify-center">
                    <h1 class="font-semibold mr-2">{{ user.name }}</h1>
                    <h2 class="w-full text-sm text-zinc-700 truncate">
                      Pesan terakhir...
                    </h2>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </section>

      <section class="flex-1 flex flex-col">
        <!-- Header chat -->
        <div class="flex items-center justify-between border-b px-5 py-4">
          <div class="flex items-center space-x-3">
            <img
              src="https://randomuser.me/api/portraits/men/7.jpg"
              class="w-10 h-10 rounded-full object-cover"
            />
            <div>
              <h2 class="text-sm font-medium">
                Lintas Komunitas Muslim Indonesia-Tiongkok
              </h2>
              <p class="text-xs text-neutral-500">Instagram</p>
            </div>
          </div>
          <div class="flex items-center space-x-4">
            <Icon class="text-xl" name="ion:call-outline" />
            <Icon class="text-xl" name="ion:videocam-outline" />
            <Icon class="text-xl" name="ion:information-circle-outline" />
          </div>
        </div>

        <!-- Chat content -->
        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          <div class="text-center text-neutral-500 text-xs mt-2">
            10 Sep 2025 20.38
          </div>

          <div class="flex justify-end">
            <div
              class="bg-blue-500 text-white px-4 py-2 rounded-2xl max-w-[60%]"
            >
              halo kak
            </div>
          </div>

          <div class="flex justify-start">
            <div
              class="bg-neutral-500 text-white px-4 py-2 rounded-2xl max-w-[60%]"
            >
              naon eta
            </div>
          </div>

          <div class="flex justify-end">
            <div
              class="bg-blue-500 text-white px-4 py-2 rounded-2xl max-w-[60%]"
            >
              Perkenalkan saya fidiansyah, kami seorang pelajar dari fahim
              quran. Kami ada rencana kunjungan ke China untuk penelitian
              teknologi, tapi belum ada yang bisa Mandarin.
            </div>
          </div>
        </div>

        <!-- Input chat -->
        <div
          class="flex items-center px-5 py-3 mx-4 mb-4 border rounded-full space-x-3"
        >
          <Icon class="text-2xl" name="ion:happy-outline" />
          <input
            type="text"
            placeholder="Kirim pesan..."
            class="flex-1 bg-transparent outline-none text-sm"
          />
          <div class="flex items-center space-x-3 text-xl">
            <Icon name="ion:image-outline" />
            <Icon name="ion:heart-outline" />
          </div>
        </div>
      </section>
    </section>
  </section>
</template>
