#!/usr/bin/env node
// Ruang kendali tim konten: mencatat ACC dan menolak tahap yang belum disetujui.
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';

const STUDIO = path.dirname(fileURLToPath(import.meta.url));
const DATA = process.env.TIM_DATA ?? STUDIO;
const PLANNER = path.join(DATA, 'planner.md');
const STATUS = path.join(DATA, 'status.json');
const KONTEN = path.join(DATA, 'konten');
const GAYA = ['manusia-bola', '2d', 'teks'];
const EMOSI = ['senang', 'sedih', 'bingung', 'kaget'];
const AKSI = ['diam', 'melambai', 'tunjuk', 'lompat', 'jalan'];
const BENDA = ['koin', 'dompet', 'rumah', 'payung', 'hp'];
const WARNA = ['teal', 'amber', 'ungu', 'merah'];

class Gagal extends Error {}
const gagal = (m) => { throw new Gagal(m); };
const baca = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const tulis = (f, d) => fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
const status = () => (fs.existsSync(STATUS) ? baca(STATUS) : {planner: null, konten: {}});
const dir = (id) => {
  if (!/^[a-z0-9-]+$/.test(id ?? '')) gagal('Nama konten hanya boleh huruf kecil, angka, dan tanda hubung.');
  return path.join(KONTEN, id);
};
const dirAda = (id) => { const d = dir(id); return fs.existsSync(d) ? d : gagal(`Konten "${id}" belum ada.`); };

// ACC menempel pada isi file. Kalau file berubah, ACC lama otomatis tidak berlaku.
const berkas = (tahap, id) => ({
  planner: () => [PLANNER],
  naskah: () => [path.join(dir(id), 'naskah.md')],
  visual: () => ['adegan.json', 'waktu.json'].map((f) => path.join(dir(id), f)),
  final: () => [path.join(dir(id), 'hasil', 'final.mp4')],
})[tahap]();
const sidik = (files) => {
  const h = createHash('sha256');
  for (const f of files) { if (!fs.existsSync(f)) return null; h.update(fs.readFileSync(f)); h.update('\0'); }
  return h.digest('hex').slice(0, 16);
};
const cekAcc = (tahap, id) => {
  const s = status();
  const acc = tahap === 'planner' ? s.planner : s.konten[id]?.[tahap];
  if (!acc) return 'belum';
  return acc.sidik === sidik(berkas(tahap, id)) ? 'acc' : 'berubah';
};
const wajib = (tahap, id) => {
  const c = cekAcc(tahap, id);
  if (c === 'belum') gagal(`Terkunci: ${tahap} belum di-ACC.`);
  if (c === 'berubah') gagal(`Terkunci: ${tahap} berubah sejak di-ACC, minta ACC ulang.`);
};

const jalankan = (cmd, args, opsi = {}) => {
  const r = spawnSync(cmd, args, {encoding: 'utf8', maxBuffer: 1 << 28, ...opsi});
  if (r.error) gagal(`${cmd} tidak bisa dijalankan: ${r.error.message}`);
  if (r.status !== 0) gagal(`${cmd} gagal:\n${((r.stderr || '') + (r.stdout || '')).slice(-1800)}`);
  return r;
};
const durasi = (f) => Number(jalankan('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]).stdout);
const kata = (s) => s.toLowerCase().normalize('NFKC').match(/[\p{L}\p{N}%]+/gu) ?? [];

function periksaAdegan(d, {contoh = false} = {}) {
  const data = baca(path.join(d, 'adegan.json'));
  const salah = [];
  const pilih = (v, daftar, nama, n) => { if (v !== undefined && !daftar.includes(v)) salah.push(`Adegan ${n}: ${nama} "${v}" tidak dikenal (${daftar.join(', ')})`); };
  if (!GAYA.includes(data.gaya)) salah.push(`gaya harus salah satu: ${GAYA.join(', ')}`);
  if (!Array.isArray(data.adegan) || !data.adegan.length) gagal('adegan.json belum berisi adegan.');
  data.adegan.forEach((a, i) => {
    const n = i + 1, v = a.visual ?? {};
    if (!a.narasi?.trim()) salah.push(`Adegan ${n}: narasi kosong`);
    if (!a.teks?.trim()) salah.push(`Adegan ${n}: teks kosong`);
    else if (a.teks.length > 70) salah.push(`Adegan ${n}: teks layar lebih dari 70 karakter`);
    pilih(a.warna, WARNA, 'warna', n); pilih(v.emosi, EMOSI, 'emosi', n); pilih(v.aksi, AKSI, 'aksi', n);
    (v.benda ?? []).forEach((b) => pilih(b, BENDA, 'benda', n));
    if (v.jenis === 'karakter') {
      if (![undefined, 1, 2, 3].includes(v.jumlah)) salah.push(`Adegan ${n}: jumlah harus 1-3`);
      if (data.gaya === 'teks' && !v.benda?.length) salah.push(`Adegan ${n}: gaya "teks" tanpa karakter, isi benda atau pakai jenis lain`);
    } else if (v.jenis === 'piramida') { if (![undefined, 1, 2, 3].includes(v.sorot)) salah.push(`Adegan ${n}: sorot harus 1-3`);
    } else if (v.jenis === 'grafik') { if (!(v.data?.length >= 2 && v.data.length <= 5 && v.data.every((x) => x.label && x.nilai >= 0) && v.data.some((x) => x.nilai > 0))) salah.push(`Adegan ${n}: grafik butuh 2-5 data {label, nilai}`);
    } else if (v.jenis === 'angka') { if (!Number.isFinite(v.nilai) || !v.label) salah.push(`Adegan ${n}: angka butuh nilai dan label`);
    } else if (v.jenis === 'daftar') { if (!(v.isi?.length >= 1 && v.isi.length <= 5)) salah.push(`Adegan ${n}: daftar butuh 1-5 isi`);
    } else if (v.jenis === 'media') {
      const f = path.resolve(d, v.file ?? '');
      if (!v.file || !f.startsWith(path.resolve(d) + path.sep) || !fs.existsSync(f)) salah.push(`Adegan ${n}: file media tidak ada di folder konten`);
    } else salah.push(`Adegan ${n}: jenis visual "${v.jenis}" tidak dikenal`);
  });
  if (!contoh) {
    const vo = fs.readFileSync(path.join(d, 'naskah.md'), 'utf8').match(/^## VO\s*\n([\s\S]*?)(?=^## |$(?![\s\S]))/m)?.[1];
    if (!vo) salah.push('naskah.md belum punya bagian "## VO"');
    else if (kata(vo).join(' ') !== kata(data.adegan.map((a) => a.narasi ?? '').join(' ')).join(' ')) salah.push('Narasi di adegan.json tidak sama dengan VO yang sudah di-ACC');
  }
  if (salah.length) gagal(salah.join('\n'));
  return data;
}

/** Waktu mulai tiap adegan dari satu rekaman: proporsi kata, lalu digeser ke jeda bicara terdekat. */
export function bagiWaktu(bobot, total, hening) {
  const semua = bobot.reduce((a, b) => a + b, 0);
  const bicara = total - hening.reduce((s, [a, b]) => s + (b - a), 0);
  const keWaktu = (target) => {
    let sisa = target, pos = 0;
    for (const [a, b] of hening) { if (sisa <= a - pos) return pos + sisa; sisa -= a - pos; pos = b; }
    return Math.min(total, pos + sisa);
  };
  const waktu = [0];
  const jeda = hening.filter(([a, b]) => a > 0.05 && b < total - 0.05).map(([a, b]) => (a + b) / 2);
  let kum = 0;
  for (let i = 0; i < bobot.length - 1; i++) {
    kum += bobot[i];
    const kira = keWaktu((kum / semua) * bicara);
    const dekat = jeda.filter((j) => j > waktu[i] + 0.3 && Math.abs(j - kira) < 1.5).sort((a, b) => Math.abs(a - kira) - Math.abs(b - kira))[0];
    waktu.push(Math.max(waktu[i] + 0.1, dekat ?? kira));
  }
  return waktu.map((x) => Math.round(x * 1000) / 1000);
}
const bobotAdegan = (data) => data.adegan.map((a) => a.narasi.length);
const waktuKira = (data) => {
  const waktu = []; let t = 0;
  for (const a of data.adegan) { waktu.push(Math.round(t * 1000) / 1000); t += Math.max(2, a.narasi.split(/\s+/).length / 2.4); }
  return {waktu, total: t, audio: null};
};

function render(d, keluar, {draf, contoh}) {
  const data = periksaAdegan(d, {contoh});
  const w = path.join(d, 'waktu.json');
  const props = {...data, ...(fs.existsSync(w) ? baca(w) : waktuKira(data))};
  if (props.waktu.length !== data.adegan.length) gagal('Jumlah adegan berubah, jalankan "suara" lagi.');
  fs.mkdirSync(path.dirname(keluar), {recursive: true});
  const fProps = `${keluar}.props.json`;
  tulis(fProps, props);
  const akar = path.dirname(STUDIO);
  const cli = path.join(akar, 'node_modules', '@remotion', 'cli', 'remotion-cli.js');
  const args = [cli, 'render', path.join(STUDIO, 'src/index.jsx'), 'Konten', keluar, `--props=${fProps}`, `--public-dir=${d}`, '--log=error', '--codec=h264'];
  if (draf) args.push('--scale=0.5', '--crf=28');
  const shell = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
  const browser = process.env.TIM_BROWSER ?? (fs.existsSync(shell) ? shell : null);
  if (browser) args.push(`--browser-executable=${browser}`);
  jalankan(process.execPath, args, {cwd: akar});
  fs.rmSync(fProps);
  return props;
}
function lembar(video, props, keluar) {
  // Satu gambar per adegan, diambil di 70% durasinya.
  const titik = props.waktu.map((t, i) => t + ((props.waktu[i + 1] ?? props.total) - t) * 0.7);
  const args = titik.flatMap((t) => ['-ss', t.toFixed(3), '-i', video]);
  const n = titik.length, kolom = Math.min(4, n);
  const skala = titik.map((_, i) => `[${i}:v]trim=end_frame=1,scale=360:640[v${i}]`).join(';');
  const susun = n === 1 ? '[v0]null[o]' : `${titik.map((_, i) => `[v${i}]`).join('')}xstack=inputs=${n}:fill=white:layout=${titik.map((_, i) => `${(i % kolom) * 370}_${Math.floor(i / kolom) * 650}`).join('|')}[o]`;
  jalankan('ffmpeg', ['-y', '-v', 'error', ...args, '-filter_complex', `${skala};${susun}`, '-map', '[o]', '-frames:v', '1', '-update', '1', keluar]);
}

const PERINTAH = {
  status() {
    const s = status(), tanda = {acc: '✅', belum: '⬜', berubah: '⚠️ berubah'};
    console.log(`Planner: ${tanda[cekAcc('planner')]} ${cekAcc('planner')}`);
    const ids = fs.existsSync(KONTEN) ? fs.readdirSync(KONTEN).filter((f) => fs.existsSync(path.join(KONTEN, f, 'naskah.md'))).sort() : [];
    for (const id of ids) {
      const w = path.join(KONTEN, id, 'waktu.json');
      console.log(`${id}: naskah ${tanda[cekAcc('naskah', id)]} | suara ${fs.existsSync(w) ? '✅' : '⬜'} | visual ${tanda[cekAcc('visual', id)]} | final ${tanda[cekAcc('final', id)]}`);
    }
    if (!ids.length) console.log('Belum ada konten.');
  },
  baru(id) {
    wajib('planner');
    const d = dir(id);
    if (fs.existsSync(d)) gagal(`Konten "${id}" sudah ada.`);
    fs.mkdirSync(d, {recursive: true});
    fs.writeFileSync(path.join(d, 'naskah.md'), `# ${id}\n\n## Hook\n\n## VO\n\n## Caption\n\n## CTA\n\n## Sumber data\n`);
    console.log(`Siap: ${path.relative(process.cwd(), d)}/naskah.md`);
  },
  acc(tahap, id) {
    if (!['planner', 'naskah', 'visual', 'final'].includes(tahap)) gagal('Tahap: planner, naskah, visual, final');
    if (tahap !== 'planner') dirAda(id);
    if (tahap === 'naskah') wajib('planner');
    if (tahap === 'visual') {
      wajib('naskah', id);
      if (!fs.existsSync(path.join(dir(id), 'hasil', 'preview.mp4'))) gagal('Buat preview dulu supaya ada yang disetujui.');
      if (baca(path.join(dir(id), 'hasil', 'preview.json')).sidik !== sidik(berkas('visual', id))) gagal('Preview sudah usang, buat ulang dulu.');
    }
    if (tahap === 'final') wajib('visual', id);
    const h = sidik(berkas(tahap, id)) ?? gagal(`Berkas ${tahap} belum ada.`);
    const s = status(), catat = {sidik: h, waktu: new Date().toISOString()};
    if (tahap === 'planner') s.planner = catat; else (s.konten[id] ??= {})[tahap] = catat;
    tulis(STATUS, s);
    console.log(`ACC ${tahap}${id ? ` ${id}` : ''} dicatat.`);
  },
  suara(id, ...files) {
    const d = dirAda(id);
    wajib('naskah', id);
    const data = periksaAdegan(d), n = data.adegan.length;
    if (files.length !== 1 && files.length !== n) gagal(`Kirim 1 file utuh atau ${n} file (satu per adegan, berurutan).`);
    files.forEach((f) => fs.existsSync(f) || gagal(`File tidak ada: ${f}`));
    const keluar = path.join(d, 'suara.wav');
    const masuk = files.flatMap((f) => ['-i', f]);
    const gabung = files.map((_, i) => `[${i}:a:0]aresample=48000,aformat=channel_layouts=mono[a${i}]`).join(';');
    jalankan('ffmpeg', ['-y', '-v', 'error', ...masuk, '-filter_complex',
      `${gabung};${files.map((_, i) => `[a${i}]`).join('')}concat=n=${files.length}:v=0:a=1,loudnorm=I=-14:TP=-1.5:LRA=11[o]`, '-map', '[o]', '-ar', '48000', keluar]);
    const total = durasi(keluar);
    let waktu;
    if (files.length === n) {
      let t = 0; waktu = files.map((f) => { const x = t; t += durasi(f); return Math.round(x * 1000) / 1000; });
    } else {
      const log = jalankan('ffmpeg', ['-hide_banner', '-i', keluar, '-af', 'silencedetect=n=-35dB:d=0.18', '-f', 'null', '-']).stderr;
      const awal = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, Number(m[1])));
      const akhir = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => Number(m[1]));
      waktu = bagiWaktu(bobotAdegan(data), total, awal.map((a, i) => [a, akhir[i] ?? total]));
    }
    tulis(path.join(d, 'waktu.json'), {audio: 'suara.wav', total: Math.round(total * 1000) / 1000, waktu, sumber: sidik([keluar])});
    console.log(`Suara ${total.toFixed(1)} detik. Mulai tiap adegan: ${waktu.join(', ')}`);
  },
  preview(id) {
    const d = dirAda(id);
    wajib('naskah', id);
    if (!fs.existsSync(path.join(d, 'waktu.json'))) gagal('Suara belum masuk. Jalankan "suara" dulu.');
    const v = path.join(d, 'hasil', 'preview.mp4');
    const props = render(d, v, {draf: true});
    lembar(v, props, path.join(d, 'hasil', 'storyboard.png'));
    tulis(path.join(d, 'hasil', 'preview.json'), {sidik: sidik(berkas('visual', id))});
    console.log(`Preview: ${path.relative(process.cwd(), v)}\nStoryboard: ${path.relative(process.cwd(), path.join(d, 'hasil', 'storyboard.png'))}`);
  },
  render(id) {
    const d = dirAda(id);
    wajib('naskah', id); wajib('visual', id);
    if (!fs.existsSync(path.join(d, 'suara.wav'))) gagal('suara.wav tidak ada di komputer ini, masukkan lagi rekamannya.');
    if (baca(path.join(d, 'waktu.json')).sumber !== sidik([path.join(d, 'suara.wav')])) gagal('Rekaman berbeda dengan yang di-ACC.');
    const v = path.join(d, 'hasil', 'final.mp4');
    render(d, v, {draf: false});
    console.log(`Final: ${path.relative(process.cwd(), v)}`);
  },
  contoh(gaya = 'manusia-bola') {
    if (!GAYA.includes(gaya)) gagal(`Gaya: ${GAYA.join(', ')}`);
    const d = path.join(STUDIO, 'contoh');
    const tmp = fs.mkdtempSync(path.join(STUDIO, 'contoh', 'hasil-'));
    try {
      tulis(path.join(tmp, 'adegan.json'), {...baca(path.join(d, 'adegan.json')), gaya});
      const v = path.join(d, 'hasil', `${gaya}.mp4`);
      const props = render(tmp, v, {draf: true, contoh: true});
      lembar(v, props, path.join(d, 'hasil', `${gaya}.png`));
      console.log(`Contoh: ${path.relative(process.cwd(), v)}`);
    } finally { fs.rmSync(tmp, {recursive: true, force: true}); }
  },
};

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const [cmd = 'status', ...args] = process.argv.slice(2);
  try {
    if (!Object.hasOwn(PERINTAH, cmd)) gagal(`Perintah: ${Object.keys(PERINTAH).join(', ')}`);
    PERINTAH[cmd](...args);
  } catch (e) {
    if (!(e instanceof Gagal)) throw e;
    console.error(e.message); process.exitCode = 1;
  }
}
