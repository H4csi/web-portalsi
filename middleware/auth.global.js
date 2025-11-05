// Isi file: middleware/auth.global.js

export default defineNuxtRouteMiddleware((to, from) => {
  // 'to' adalah rute tujuan
  
  // 1. Ambil "kartu akses" (token) dari cookie
  const token = useCookie('authToken');

  // 2. Tentukan halaman mana saja yang butuh "satpam" (login)
  // Ini adalah halaman-halaman yang baru saja kita reset
  const protectedPages = [
    '/home/home',
    '/explore',
    '/p' // Ini akan melindungi /p/123, /p/abc, dll.
    // Tambahkan halaman lain yang butuh login di sini
  ];

  // 3. Tentukan halaman auth (yang TIDAK boleh diakses setelah login)
  const authPages = [
    '/', // Halaman login kita
    '/auth/register',
    '/auth/forgot-password',
    '/auth/success'
  ];

  // --- LOGIKA SATPAM ---

  // Cek apakah rute tujuan adalah salah satu halaman yang dilindungi
  const isProtected = protectedPages.some(page => to.path.startsWith(page));
  
  // Cek apakah rute tujuan adalah salah satu halaman auth
  const isAuthPage = authPages.includes(to.path);

  // LOGIKA 1: Jika user BELUM login (tidak punya token)
  // dan mencoba masuk ke HALAMAN YANG DILINDUNGI
  if (!token.value && isProtected) {
    console.log('SATPAM: Ditolak! Anda belum login. Tendang ke /');
    // "TENDANG" dia kembali ke halaman login ('/')
    return navigateTo('/');
  }

  // LOGIKA 2: Jika user SUDAH login (punya token)
  // dan mencoba membuka HALAMAN LOGIN/REGISTER
  if (token.value && isAuthPage) {
    console.log('SATPAM: Ditolak! Anda sudah login. Tendang ke /home/home');
    // "TENDANG" dia ke halaman home
    return navigateTo('/home/home');
  }

  // Jika tidak ada masalah, biarkan dia lewat
  console.log('SATPAM: Aman. Silakan lewat.');
  return;
});