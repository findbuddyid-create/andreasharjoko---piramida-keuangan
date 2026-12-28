# Video dengan Revideo

1. `cd revideo && npm install`
2. Salin `videos/contoh.json`, misalnya jadi `videos/video-baru.json`, lalu ganti teksnya.
3. `npm run render -- videos/video-baru.json`. Hasilnya ada di `out/video-baru.mp4` (1080x1920).

`npm run preview` membuka editor di browser. Animasi, warna, dan tata letak ada di `src/scenes/piramida.tsx`.

Tutup preview dulu sebelum render. Kalau keduanya mulai bersamaan, render bisa macet.

## Video cerita Rina

`npm run render -- videos/rina.json`

Teks dan durasi tiap kalimat ada di `videos/rina.json` (tanda `|` memisahkan potongan subtitle). Animasinya di `src/scenes/rina.tsx`, karakter dan gambarnya di `src/scenes/kartun.tsx`. Naskah rekam suara: `videos/rina-naskah.md`.
