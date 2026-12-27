# Video dengan Revideo

1. `cd revideo && npm install`
2. Salin `videos/contoh.json`, misalnya jadi `videos/video-baru.json`, lalu ganti teksnya.
3. `npm run render -- videos/video-baru.json`. Hasilnya ada di `out/video-baru.mp4` (1080x1920).

`npm run preview` membuka editor di browser. Animasi, warna, dan tata letak ada di `src/scenes/piramida.tsx`.

Tutup preview dulu sebelum render. Kalau keduanya mulai bersamaan, render bisa macet.
