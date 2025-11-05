<script setup>
const route = useRoute();

const menus = ref([
  { icon: "ion:home-outline", name: "beranda", url: "/" },
  { icon: "ion:search-outline", name: "cari", url: "" },
  { icon: "ion:compass-outline", name: "jelajahi", url: "/explore" },
  {
    icon: "ion:cart-outline",
    name: "marketplace",
    url: "https://store.portalsi.com/",
  },
  { icon: "ion:chatbox-ellipses-outline", name: "pesan", url: "/direct" },
  { icon: "ion:notifications-outline", name: "notifikasi", url: "" },
  { icon: "ion:add-outline", name: "buat", url: "/" },
  { icon: "ion:person-outline", name: "profil", url: "/profile" },
]);

const isCollapsed = ref(false);
const searchCollapsed = ref(false);
const notifCollapsed = ref(false);

// toggle collapse khusus menu "cari"
const handleClick = (menu) => {
  if (menu.name === "cari") {
    searchCollapsed.value = !searchCollapsed.value;
    notifCollapsed.value = false;
    isCollapsed.value = !isCollapsed.value;
  } else if (menu.name === "notifikasi") {
    notifCollapsed.value = !notifCollapsed.value;
    searchCollapsed.value = false;
    isCollapsed.value = !isCollapsed.value;
  } else {
    searchCollapsed.value = false;
    notifCollapsed.value = false;
    isCollapsed.value = false;
  }
};
</script>

<template>
  <!-- SIDEBAR -->
  <nav
    class="fixed top-0 left-0 h-full py-[30px] px-[14px] duration-500 border-r bg-white z-50"
    :class="isCollapsed ? 'w-[90px]' : 'w-[250px]'"
  >
    <header class="relative flex items-center mx-4">
      <Icon
        class="absolute text-[28px] font-semibold opacity-0 duration-300"
        :class="{ 'opacity-100': isCollapsed }"
        name="ion:logo-instagram"
      />
      <span
        class="text-2xl font-semibold duration-300"
        :class="{ 'opacity-0': isCollapsed }"
        >PortalSi</span
      >
    </header>

    <div class="h-full flex flex-col justify-between">
      <div class="mt-[10px]">
        <ul>
          <li
            class="h-[50px] mt-[10px] list-none flex items-center"
            v-for="menu in menus"
            :key="menu.name"
          >
            <!-- jika url eksternal -->
            <template v-if="menu.url.startsWith('http')">
              <a
                :href="menu.url"
                rel="noopener noreferrer"
                class="h-full w-full flex items-center no-underline rounded-[6px] cursor-pointer hover:bg-ps-accent-yellow duration-300"
              >
                <Icon
                  :name="menu.icon"
                  class="flex items-center justify-center min-w-[60px] text-[28px] duration-200"
                />
                <span
                  class="text-[16px] font-medium whitespace-nowrap duration-200 capitalize"
                  :class="{ 'opacity-0': isCollapsed }"
                  >{{ menu.name }}</span
                >
              </a>
            </template>

            <!-- jika url internal -->
            <template v-else>
              <NuxtLink
                :to="menu.url"
                class="h-full w-full flex items-center no-underline rounded-[6px] cursor-pointer hover:bg-ps-accent-yellow duration-300"
                @click="handleClick(menu)"
              >
                <Icon
                  :name="menu.icon"
                  class="flex items-center justify-center min-w-[60px] text-[28px] duration-200"
                />
                <span
                  class="text-[16px] font-medium whitespace-nowrap duration-200 capitalize"
                  :class="{ 'opacity-0': isCollapsed }"
                  >{{ menu.name }}</span
                >
              </NuxtLink>
            </template>
          </li>
        </ul>
      </div>
    </div>
  </nav>

  <!-- CARI  -->
  <div
    class="fixed top-0 left-[90px] h-full py-[30px] duration-500 border-r bg-white z-50"
    :class="searchCollapsed ? 'w-[380px]' : 'w-0 opacity-0'"
  >
    <div
      class="duration-500"
      :class="searchCollapsed ? '' : '-translate-x-[30rem] opacity-0'"
    >
      <div class="px-5">
        <div class="font-semibold text-xl mb-3">Cari</div>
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
      <div class="w-full h-[0.1px] border my-5"></div>
      <div>
        <div class="flex items-center justify-between my-5 text-sm px-5">
          <p class="font-semibold">Terbaru</p>
          <a class="font-semibold text-blue-400" href="">Hapus Semua</a>
        </div>
        <div
          class="flex items-center justify-between py-1 px-5 cursor-pointer hover:bg-slate-200"
        >
          <div class="flex items-center justify-">
            <div class="flex items-center space-y-1 p-1">
              <a class="block w-12 h-12 p-1 rounded-full bg-white" href="#">
                <Icon
                  class="h-full w-full rounded-full object-cover"
                  name="material-symbols-light:person-rounded"
                />
              </a>
            </div>
            <div class="w-full px-1 flex flex-col justify-center">
              <h1 class="font-semibold -mb-0.5 mr-2">olike..</h1>
              <div class="flex items-center justify-center">
                <h2 class="text-sm -mt-0.5 text-zinc-700">palorolik</h2>
                <Icon
                  name="ion:ellipse"
                  class="w-[5px] h-[5px] mt-0.5 mx-2 text-zinc-700"
                />
                <h2 class="text-sm -mt-0.5 text-zinc-700">mengikuti</h2>
              </div>
            </div>
          </div>
          <div><Icon class="w-6 h-6 mt-1" name="ion:close" /></div>
        </div>
      </div>
    </div>
  </div>

  <!-- NOTIFIKASI -->
  <div
    class="fixed top-0 left-[90px] h-full py-[30px] duration-500 border-r bg-white z-50"
    :class="notifCollapsed ? 'w-[380px] px-5' : 'w-0 px-0 opacity-0'"
  >
    <div
      class="duration-500"
      :class="notifCollapsed ? '' : '-translate-x-[30rem] opacity-0'"
    >
      <div>
        <div class="font-semibold text-xl mb-3">Notifikasi</div>
        <div class="font-semibold text-base mb-3">Bulan ini</div>
      </div>
      <div>
        <div class="flex items-center justify-between mb-1">
          <div class="flex items-center justify-center">
            <div class="flex items-center space-y-1 p-1">
              <a class="block w-12 h-12 p-1 rounded-full bg-white" href="#">
                <Icon
                  class="h-full w-full rounded-full object-cover"
                  name="material-symbols-light:person-rounded"
                />
              </a>
            </div>
            <div class="w-full px-1 flex">
              <h1 class="text-sm -mb-0.5 mr-1">
                <span class="font-semibold">olike</span> mulai mengikuti Anda.
              </h1>
              <h2 class="text-sm text-zinc-700">Sep 10</h2>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
