<template>
  <section class="absolute top-0 right-0 w-[calc(100%-250px)]">
    <section class="p-5">
      <div class="fixed top-0 w-full h-5 bg-white"></div>
      <div class="mt-8 grid grid-cols-3">
        <div
          v-for="(item, index) in images"
          :key="index"
          class="relative cursor-pointer"
          :class="[item.rowSpan ? `row-span-2` : '']"
        >
          <nuxt-link to="/p">
            <img class="w-full h-full object-cover" :src="item.url" />
            <div
              class="absolute top-0 right-0 w-full h-full bg-[rgba(0,0,0,0.3)] flex items-center justify-center space-x-8 z-10 opacity-0 hover:opacity-100"
            >
              <div
                class="flex items-center justify-center text-lg text-white font-semibold"
              >
                <Icon class="w-7 h-7 mr-2" name="ion:heart" /> 400
              </div>
              <div
                class="flex items-center justify-center text-lg text-white font-semibold"
              >
                <Icon class="w-7 h-7 mr-2" name="ion:chatbubble" /> 400
              </div>
            </div>
            <!-- <Icon
          class="absolute top-5 right-5 w-7 h-7 bg-white shadow-[0_35px_35px_rgba(0,0,0,0.25)]"
          name="ion:play"
        /> -->
            <Icon
              class="absolute top-5 right-5 w-7 h-7 bg-white shadow-[0_35px_35px_rgba(0,0,0,0.25)] rotate-180"
              name="ion:copy"
            />
          </nuxt-link>
        </div>
      </div>
    </section>
  </section>
</template>

<script setup>
const images = [
  { url: "https://picsum.photos/id/1011/300/300" },
  { url: "https://picsum.photos/id/1012/300/300" },
  { url: "https://picsum.photos/id/1013/300/300", rowSpan: true }, // besar
  { url: "https://picsum.photos/id/1014/300/300" },
  { url: "https://picsum.photos/id/1015/300/300" },
  { url: "https://picsum.photos/id/1016/300/300", rowSpan: true }, // besar
  { url: "https://picsum.photos/id/1017/300/300" },
  { url: "https://picsum.photos/id/1018/300/300" },
  { url: "https://picsum.photos/id/1019/300/300" },
  { url: "https://picsum.photos/id/1020/300/300" },
];
</script>
