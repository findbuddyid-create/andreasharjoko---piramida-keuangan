import React from 'react';
import {useCurrentFrame, useVideoConfig, spring} from 'remotion';

const KULIT = '#F6C9A0';

const Wajah = ({emosi, frame, r}) => {
  const kedip = frame % 80 < 4 ? 0.1 : 1;
  const mulut = {
    senang: `M ${-r * 0.3} ${r * 0.16} Q 0 ${r * 0.52} ${r * 0.3} ${r * 0.16} Z`,
    sedih: `M ${-r * 0.24} ${r * 0.36} Q 0 ${r * 0.1} ${r * 0.24} ${r * 0.36}`,
    bingung: `M ${-r * 0.22} ${r * 0.28} Q ${-r * 0.08} ${r * 0.16} 0 ${r * 0.28} T ${r * 0.22} ${r * 0.26}`,
  }[emosi];
  const alis = {senang: [0, 0], sedih: [-16, 16], bingung: [-14, -10], kaget: [0, 0]}[emosi];
  const naik = emosi === 'kaget' ? r * 0.14 : 0;
  return (
    <g stroke="#2C2C2A" strokeWidth={r * 0.055} strokeLinecap="round" strokeLinejoin="round" fill="none">
      {[-1, 1].map((s, i) => (
        <g key={s}>
          <ellipse cx={s * r * 0.3} cy={-r * 0.1} rx={r * (emosi === 'kaget' ? 0.13 : 0.09)}
            ry={r * (emosi === 'kaget' ? 0.17 : 0.13) * kedip} fill="#2C2C2A" stroke="none" />
          <circle cx={s * r * 0.3 + r * 0.03} cy={-r * 0.15} r={r * 0.035 * kedip} fill="#fff" stroke="none" />
          <line x1={s * r * 0.3 - r * 0.12} x2={s * r * 0.3 + r * 0.12} y1={-r * 0.36 - naik} y2={-r * 0.36 - naik}
            transform={`rotate(${alis[i]} ${s * r * 0.3} ${-r * 0.36})`} />
        </g>
      ))}
      {emosi === 'kaget'
        ? <ellipse cx={0} cy={r * 0.32} rx={r * 0.12} ry={r * 0.16} fill="#7A2E2E" />
        : <path d={mulut} fill={emosi === 'senang' ? '#7A2E2E' : 'none'} />}
    </g>
  );
};

// Sudut lengan [kiri, kanan] dalam derajat; 90 = lurus ke bawah.
const lengan = (aksi, t) => {
  const a = Math.sin(t * 2.2) * 5;
  switch (aksi) {
    case 'melambai': return [120 + a, -55 + Math.sin(t * 10) * 20];
    case 'tunjuk': return [125 + a, -25 + a * 0.5];
    case 'lompat': return [215 + a * 2, -35 - a * 2];
    case 'jalan': return [105 + Math.sin(t * 8) * 28, 75 + Math.sin(t * 8) * 28];
    default: return [125 + a, 55 - a];
  }
};

const Tangan = ({x, y, sudut, p, warna, tebal}) => {
  const rad = (sudut * Math.PI) / 180;
  const ex = x + Math.cos(rad) * p, ey = y + Math.sin(rad) * p;
  return (
    <g>
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={warna} strokeWidth={tebal} strokeLinecap="round" />
      <circle cx={ex} cy={ey} r={tebal * 0.72} fill={KULIT} />
    </g>
  );
};

const Kaki = ({x, y, p, ayun, warna, tebal}) => {
  const ex = x + Math.sin(ayun) * p, ey = y + Math.cos(ayun) * p;
  return (
    <g>
      <line x1={x} y1={y} x2={ex} y2={ey} stroke={warna} strokeWidth={tebal} strokeLinecap="round" />
      <ellipse cx={ex + tebal * 0.4} cy={ey + tebal * 0.2} rx={tebal * 1.1} ry={tebal * 0.6} fill="#2C2C2A" />
    </g>
  );
};

/** Digambar di dalam <svg>; (x, y) adalah titik pijak. */
export const Karakter = ({gaya, x, y, skala = 1, emosi = 'senang', aksi = 'diam', warna, gelap, jeda = 0}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = (frame + jeda * 7) / fps;
  const masuk = spring({frame: frame - jeda, fps, config: {damping: 11, mass: 0.7}});
  const fase = Math.sin(t * 5.5);
  const loncat = aksi === 'lompat' ? Math.abs(fase) * 110 : aksi === 'jalan' ? Math.abs(Math.sin(t * 8)) * 14 : 0;
  const gepeng = aksi === 'lompat' ? 1 - Math.max(0, 0.35 - Math.abs(fase)) * 0.45 : 1 + Math.sin(t * 2.6) * 0.018;
  const [kiri, kanan] = lengan(aksi, t);
  const ayun = aksi === 'jalan' ? Math.sin(t * 8) * 0.5 : aksi === 'lompat' ? -Math.abs(fase) * 0.4 : 0;
  const geser = aksi === 'jalan' ? Math.sin(t * 0.9) * 60 : 0;
  const id = `k-${warna.slice(1)}`;

  return (
    <g transform={`translate(${x + geser} ${y}) scale(${skala * masuk})`}>
      <ellipse cx={0} cy={8} rx={130 * (1 - loncat / 260)} ry={18} fill="#000" opacity={0.13} />
      <g transform={`translate(0 ${-loncat}) scale(${2 - gepeng} ${gepeng})`}>
        {gaya === 'manusia-bola' ? (
          <>
            <defs>
              <radialGradient id={id} cx="35%" cy="28%" r="80%">
                <stop offset="0%" stopColor="#fff" stopOpacity="0.75" />
                <stop offset="35%" stopColor={warna} />
                <stop offset="100%" stopColor={gelap} />
              </radialGradient>
            </defs>
            <Kaki x={-52} y={-85} p={75} ayun={ayun} warna={gelap} tebal={26} />
            <Kaki x={52} y={-85} p={75} ayun={-ayun} warna={gelap} tebal={26} />
            <Tangan x={-128} y={-215} sudut={kiri} p={95} warna={gelap} tebal={26} />
            <Tangan x={128} y={-215} sudut={kanan} p={95} warna={gelap} tebal={26} />
            <circle cx={0} cy={-220} r={150} fill={`url(#${id})`} />
            <g transform="translate(0 -225)"><Wajah emosi={emosi} frame={frame + jeda * 9} r={150} /></g>
          </>
        ) : (
          <>
            <Kaki x={-30} y={-150} p={140} ayun={ayun} warna={gelap} tebal={34} />
            <Kaki x={30} y={-150} p={140} ayun={-ayun} warna={gelap} tebal={34} />
            <Tangan x={-68} y={-300} sudut={kiri} p={130} warna={warna} tebal={32} />
            <rect x={-78} y={-335} width={156} height={205} rx={58} fill={warna} />
            <Tangan x={68} y={-300} sudut={kanan} p={130} warna={warna} tebal={32} />
            <rect x={-22} y={-365} width={44} height={50} rx={18} fill={KULIT} />
            <circle cx={0} cy={-435} r={88} fill={KULIT} />
            <path d="M -92 -432 Q -98 -540 0 -542 Q 98 -540 92 -432 Q 62 -500 -10 -494 Q -66 -492 -92 -432 Z" fill="#2C2C2A" />
            <g transform="translate(0 -422)"><Wajah emosi={emosi} frame={frame + jeda * 9} r={88} /></g>
          </>
        )}
      </g>
    </g>
  );
};
