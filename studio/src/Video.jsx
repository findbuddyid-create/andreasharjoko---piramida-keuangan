import React from 'react';
import {
  AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender,
  interpolate, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import '@fontsource/plus-jakarta-sans/latin-600.css';
import '@fontsource/plus-jakarta-sans/latin-800.css';
import {Karakter} from './Karakter.jsx';

export const FPS = 30;
const FONT = "'Plus Jakarta Sans', sans-serif";
const tunggu = delayRender('Memuat font');
Promise.all(['600', '800'].map((w) => document.fonts.load(`${w} 40px 'Plus Jakarta Sans'`)))
  .finally(() => continueRender(tunggu));

// Warna diambil dari halaman asesmen Piramida Keuangan.
const PALET = {
  teal: {bg: '#E1F5EE', mid: '#1D9E75', dk: '#085041'},
  amber: {bg: '#FAEEDA', mid: '#EF9F27', dk: '#633806'},
  ungu: {bg: '#EEEDFE', mid: '#7F77DD', dk: '#3C3489'},
  merah: {bg: '#FCEBEB', mid: '#D9534F', dk: '#A32D2D'},
};
const URUT = ['ungu', 'teal', 'amber'];
const jepit = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'};
const usePop = (jeda = 0) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  return spring({frame: frame - jeda, fps, config: {damping: 13, mass: 0.7}});
};

const BENDA = {
  koin: (w) => <g><circle r={62} fill="#EF9F27" /><circle r={46} fill="#FAC45F" /><text y={17} textAnchor="middle" fontSize={46} fontWeight={800} fill="#633806">Rp</text></g>,
  dompet: (w) => <g><rect x={-85} y={-60} width={170} height={120} rx={22} fill={w.dk} /><rect x={-85} y={-32} width={170} height={92} rx={22} fill={w.mid} /><rect x={28} y={-8} width={70} height={42} rx={16} fill={w.dk} /><circle cx={52} cy={13} r={9} fill="#fff" /></g>,
  rumah: (w) => <g><path d="M -95 -10 L 0 -95 L 95 -10 Z" fill={w.dk} /><rect x={-70} y={-12} width={140} height={100} fill={w.mid} /><rect x={-20} y={26} width={40} height={62} rx={6} fill="#fff" /></g>,
  payung: (w) => <g><path d="M -110 0 Q -100 -105 0 -108 Q 100 -105 110 0 Q 82 -22 55 0 Q 28 -22 0 0 Q -28 -22 -55 0 Q -82 -22 -110 0 Z" fill={w.mid} /><path d="M 0 -4 V 82 Q 0 104 -22 104 Q -42 104 -42 84" fill="none" stroke={w.dk} strokeWidth={11} strokeLinecap="round" /></g>,
  hp: (w) => <g><rect x={-48} y={-88} width={96} height={176} rx={18} fill="#2C2C2A" /><rect x={-39} y={-72} width={78} height={140} rx={6} fill={w.bg} /><path d="M -24 36 V 12 M 0 36 V -14 M 24 36 V -40" stroke={w.mid} strokeWidth={13} strokeLinecap="round" /></g>,
};

const Benda = ({nama, x, y, w, i = 0}) => {
  const pop = usePop(8 + i * 5);
  const t = useCurrentFrame() / FPS;
  return <g fontFamily={FONT} transform={`translate(${x} ${y + Math.sin(t * 2.4 + i) * 14}) scale(${pop * 1.25}) rotate(${Math.sin(t * 1.7 + i) * 6})`}>{BENDA[nama](w)}</g>;
};

// Semua visual digambar di kanvas 1080x860.
const VISUAL = {
  karakter: ({v, w, gaya}) => {
    const n = v.jumlah ?? 1;
    const xs = {1: [540], 2: [320, 760], 3: [230, 540, 850]}[n];
    const benda = v.benda ?? [];
    return <>
      {benda.map((b, i) => <Benda key={b + i} nama={b} i={i} w={w} x={benda.length === 1 ? 840 : 220 + (640 / (benda.length - 1)) * i} y={130} />)}
      {gaya === 'teks' ? null : xs.map((x, i) => {
        const p = i === 0 ? w : PALET[URUT[(URUT.indexOf(v._warna) + i + 3) % 3]];
        return <Karakter key={x} gaya={gaya} x={x} y={820} skala={[1.45, 1.1, 0.85][n - 1] * (gaya === '2d' ? 0.8 : 1)}
          emosi={v.emosi} aksi={v.aksi} warna={p.mid} gelap={p.dk} jeda={i * 5} />;
      })}
    </>;
  },
  piramida: ({v, w, gaya}) => {
    const frame = useCurrentFrame();
    const lap = [['Cashflow', 'teal'], ['Manajemen Risiko', 'amber'], ['Wealth Building', 'ungu']];
    const goyang = v.goyah ? Math.sin(frame * 0.45) * 3.2 : 0;
    return <>
      <g transform={`rotate(${goyang} 430 810)`} fontFamily={FONT}>
        {lap.map(([nama, warna], i) => {
          const pop = usePop(i * 9);
          const aktif = !v.sorot || v.sorot === i + 1;
          const bawah = 810 - i * 235, atas = bawah - 220;
          const lb = 400 - i * 125, la = lb - 117;
          return <g key={nama} opacity={pop * (aktif ? 1 : 0.28)} transform={`translate(0 ${(1 - pop) * -160})`}>
            <path d={`M ${430 - lb} ${bawah} L ${430 - la} ${atas} L ${430 + la} ${atas} L ${430 + lb} ${bawah} Z`}
              fill={PALET[warna].mid} stroke={PALET[warna].mid} strokeWidth={14} strokeLinejoin="round" />
            <text x={430} y={bawah - (i === 2 ? 65 : 92)} textAnchor="middle" fill="#fff" fontWeight={800} fontSize={[52, 40, 30][i]}>
              {i === 2 ? <><tspan x={430} dy={-34}>Wealth</tspan><tspan x={430} dy={36}>Building</tspan></> : nama}
            </text>
          </g>;
        })}
      </g>
      {gaya === 'teks' ? null : <Karakter gaya={gaya} x={920} y={820} skala={gaya === '2d' ? 0.6 : 0.72}
        emosi={v.emosi ?? (v.goyah ? 'kaget' : 'senang')} aksi={v.aksi ?? 'diam'} warna={w.mid} gelap={w.dk} jeda={24} />}
    </>;
  },
  grafik: ({v, w}) => {
    const frame = useCurrentFrame();
    const maks = Math.max(...v.data.map((d) => d.nilai));
    const slot = 920 / v.data.length;
    return <g fontFamily={FONT} textAnchor="middle">
      <line x1={70} x2={1010} y1={740} y2={740} stroke={w.dk} strokeWidth={6} strokeLinecap="round" opacity={0.35} />
      {v.data.map((d, i) => {
        const p = interpolate(frame, [i * 7, i * 7 + 24], [0, 1], jepit);
        const e = 1 - (1 - p) ** 3, t = (d.nilai / maks) * 580 * e, x = 80 + slot * i + slot / 2;
        return <g key={d.label}>
          <rect x={x - slot * 0.32} y={740 - t} width={slot * 0.64} height={t} rx={Math.min(20, t / 2)} fill={d.sorot ? PALET.merah.mid : w.mid} />
          <text x={x} y={740 - t - 26} fontSize={50} fontWeight={800} fill={w.dk} opacity={p}>{`${Math.round(d.nilai * e)}${v.akhiran ?? ''}`}</text>
          <text x={x} y={806} fontSize={v.data.length > 3 ? 32 : 40} fontWeight={600} fill="#2C2C2A">{d.label}</text>
        </g>;
      })}
    </g>;
  },
  angka: ({v, w, gaya}) => {
    const frame = useCurrentFrame();
    const p = 1 - (1 - interpolate(frame, [0, 32], [0, 1], jepit)) ** 3;
    const isi = `${v.awalan ?? ''}${Math.round(v.nilai * p).toLocaleString('id-ID')}${v.akhiran ?? ''}`;
    const penuh = `${v.awalan ?? ''}${v.nilai.toLocaleString('id-ID')}${v.akhiran ?? ''}`;
    return <g fontFamily={FONT} textAnchor="middle">
      <text x={540} y={250} fontSize={Math.min(230, 1500 / penuh.length)} fontWeight={800} fill={w.mid}>{isi}</text>
      <text x={540} y={345} fontSize={Math.min(46, 1650 / (v.label ?? '').length)} fontWeight={600} fill={w.dk}>{v.label}</text>
      {gaya === 'teks' ? null : <Karakter gaya={gaya} x={540} y={820} skala={gaya === '2d' ? 0.72 : 0.95} emosi={v.emosi ?? 'kaget'} aksi={v.aksi ?? 'diam'} warna={w.mid} gelap={w.dk} jeda={10} />}
    </g>;
  },
  daftar: ({v, w}) => <g fontFamily={FONT}>
    {v.isi.map((s, i) => {
      const pop = usePop(i * 12);
      const y = 430 - (v.isi.length * 170) / 2 + i * 170;
      return <g key={s} opacity={Math.min(1, pop)} transform={`translate(${(1 - pop) * -200} 0)`}>
        <rect x={80} y={y} width={920} height={142} rx={36} fill="#fff" />
        <circle cx={160} cy={y + 71} r={42} fill={w.mid} />
        <path d={`M ${141} ${y + 72} l 14 15 l 25 -30`} fill="none" stroke="#fff" strokeWidth={11} strokeLinecap="round" strokeLinejoin="round" />
        <text x={232} y={y + 87} fontSize={Math.min(46, 1330 / s.length)} fontWeight={600} fill="#2C2C2A">{s}</text>
      </g>;
    })}
  </g>,
};

const Subtitle = ({narasi, durasi}) => {
  const frame = useCurrentFrame();
  const kata = narasi.split(/\s+/);
  const potong = [];
  for (const k of kata) {
    const akhir = potong[potong.length - 1];
    if (!akhir || [...akhir, k].join(' ').length > 32 || /[.!?,:;]$/.test(akhir[akhir.length - 1])) potong.push([k]);
    else akhir.push(k);
  }
  const total = narasi.length;
  let awal = 0;
  const p = frame / durasi;
  const aktif = potong.find((q) => { awal += q.join(' ').length + 1; return p < awal / total; }) ?? potong[potong.length - 1];
  return <div style={{position: 'absolute', left: 90, right: 90, top: 1390, display: 'flex', justifyContent: 'center'}}>
    <span style={{font: `600 46px/1.35 ${FONT}`, color: '#fff', background: 'rgba(28,28,26,.88)', padding: '14px 30px', borderRadius: 22, textAlign: 'center'}}>{aktif.join(' ')}</span>
  </div>;
};

const Adegan = ({a, i, gaya, durasi}) => {
  const frame = useCurrentFrame();
  const warna = a.warna ?? URUT[i % 3];
  const w = PALET[warna];
  const pop = usePop();
  const Isi = VISUAL[a.visual.jenis];
  const media = a.visual.jenis === 'media';
  const gelap = media;
  return <AbsoluteFill style={{background: w.bg, overflow: 'hidden'}}>
    {media ? <>
      {/\.(mp4|webm|mov)$/i.test(a.visual.file)
        ? <OffthreadVideo muted src={staticFile(a.visual.file)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        : <Img src={staticFile(a.visual.file)} style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1 + (frame / durasi) * 0.08})`}} />}
      <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.6), transparent 40%)'}} />
    </> : <svg viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <circle cx={960 + Math.sin(frame / 50) * 24} cy={250} r={300} fill={w.mid} opacity={0.1} />
      <circle cx={70} cy={1700 + Math.cos(frame / 60) * 24} r={380} fill={w.mid} opacity={0.1} />
      <g transform="translate(0 500)"><Isi v={{...a.visual, _warna: warna}} w={w} gaya={gaya} /></g>
    </svg>}
    <div style={{position: 'absolute', left: 80, right: 80, top: 210, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center',
      transform: `scale(${0.8 + pop * 0.2})`, opacity: Math.min(1, pop)}}>
      <div style={{font: `800 ${a.teks.length > 42 ? 58 : a.teks.length > 24 ? 70 : 86}px/1.15 ${FONT}`, letterSpacing: '-0.02em', color: gelap ? '#fff' : w.dk, textAlign: 'center', textWrap: 'balance'}}>{a.teks}</div>
    </div>
    <Subtitle narasi={a.narasi} durasi={durasi} />
  </AbsoluteFill>;
};

export const Video = ({gaya, adegan, waktu, total, audio, akun}) => <AbsoluteFill>
  {adegan.map((a, i) => {
    const dari = Math.round((i === 0 ? 0 : waktu[i]) * FPS);
    const sampai = Math.round((waktu[i + 1] ?? total) * FPS);
    return <Sequence key={i} from={dari} durationInFrames={Math.max(1, sampai - dari)}>
      <Adegan a={a} i={i} gaya={gaya} durasi={sampai - dari} />
    </Sequence>;
  })}
  {akun ? <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', font: `600 32px ${FONT}`, color: '#5F5E5A'}}>{akun}</div> : null}
  {audio ? <Audio src={staticFile(audio)} /> : null}
</AbsoluteFill>;
