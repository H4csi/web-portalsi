<script setup>
const images = [
  { url: "https://picsum.photos/id/1011/300/300" },
  { url: "https://picsum.photos/id/1012/300/300" },
  { url: "https://picsum.photos/id/1013/300/300" },
  { url: "https://picsum.photos/id/1014/300/300" },
  { url: "https://picsum.photos/id/1015/300/300" },
  { url: "https://picsum.photos/id/1016/300/300" },
  { url: "https://picsum.photos/id/1018/300/300" },
  { url: "https://picsum.photos/id/1019/300/300" },
  { url: "https://picsum.photos/id/1020/300/300" },
];
</script>

<template>
  <section class="absolute top-0 right-0 w-[calc(100%-250px)] py-10">
    <!-- PROFILE INFO -->
    <userInfo></userInfo>

    <!-- POST -->
    <section class="flex flex-col items-center justify-center py-12">
      <div class="w-4/5 mx-auto mt-10">
        <!-- TAB HEADER -->
        <div class="relative flex justify-around rounded-lg p-2 text-white">
          <nuxt-link
            to="/user"
            class="relative flex-1 py-2 rounded-md text-center font-semibold text-zinc-400 active:text-zinc-600"
          >
            Post
          </nuxt-link>
          <nuxt-link
            to="/user/clips"
            class="relative flex-1 py-2 rounded-md text-center font-semibold text-zinc-400 active:text-zinc-600"
          >
            Clips
          </nuxt-link>
          <nuxt-link
            to="/user/tagged"
            class="relative flex-1 py-2 rounded-md text-center font-semibold text-black"
          >
            Tagged
          </nuxt-link>

          <!-- UNDERLINE ANIMATION -->
          <div
            class="absolute right-0 bottom-1 h-[2px] w-1/3 z-10 bg-black rounded-full transition-all duration-300"
          ></div>
          <div class="absolute bottom-1 border w-full"></div>
        </div>
      </div>

      <div class="w-4/5">
        <div class="grid grid-cols-3">
          <div
            v-for="(item, index) in images"
            :key="index"
            class="relative cursor-pointer"
            :class="[item.rowSpan ? `row-span-2` : '']"
          >
            <nuxt-link to="/p">
              <img class="w-full h-[21rem] object-cover" :src="item.url" />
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
      </div>
    </section>

    <!-- FOOTER -->
    <profileFooter></profileFooter>
  </section>
</template>
