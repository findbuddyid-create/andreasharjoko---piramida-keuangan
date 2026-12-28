/** @jsxImportSource @revideo/2d/lib */
import {Circle, Line, Node, Path, Rect, Txt, makeScene2D} from '@revideo/2d';
import type {ThreadGenerator} from '@revideo/core';
import {
  all,
  chain,
  createRef,
  createSignal,
  delay,
  easeInCubic,
  easeInOutCubic,
  easeOutBack,
  easeOutBounce,
  easeOutCubic,
  linear,
  useScene,
  waitFor,
} from '@revideo/core';
import naskah from '../../videos/rina.json';
import type {Mood} from './kartun';
import {
  AMBER,
  CORAL,
  CREAM,
  Darurat,
  INK,
  Kotak,
  PURPLE,
  Rina,
  Stiker,
  TEAL,
  TIER_H,
  Tingkat,
} from './kartun';

const LANTAI = 230;
const PX = 120; // titik tengah piramida
const TY = {
  1: LANTAI - TIER_H / 2,
  2: LANTAI - TIER_H * 1.5,
  3: LANTAI - TIER_H * 2.5,
};
const GAJI = ['Rp5.000.000', 'Rp7.000.000', 'Rp9.000.000', 'Rp12.000.000'];
const MALAM = '#5A6184';

export default makeScene2D('rina', function* (view) {
  const {lines} = useScene().variables.get('video', naskah)();
  const total = lines.reduce((sum, line) => sum + line.durasi, 0) + 5;

  const time = createSignal(0);
  const mood = createSignal<Mood>('senang');
  const arm = createSignal(0);
  const open = createSignal(0);
  const shake = createSignal(0);
  const sub = createRef<Txt>();
  const bg = createRef<Rect>();
  const world = createRef<Node>();
  const rays = createRef<Node>();

  view.fontFamily('Inter, Arial, sans-serif');
  view.add(
    <>
      <Rect ref={bg} size={['100%', '100%']} fill={CREAM} />
      <Node ref={rays} opacity={0} y={-160} rotation={() => time() * 6}>
        {Array.from({length: 12}, (_, i) => (
          <Path
            data={'M 0 0 L -130 -1500 L 130 -1500 Z'}
            rotation={i * 30}
            fill={'#ffffff'}
            opacity={0.35}
          />
        ))}
      </Node>
      <Node ref={world} x={() => Math.sin(time() * 70) * shake()} />
      <Txt ref={sub} y={400} fontSize={70} fontWeight={800} fill={INK} />
    </>,
  );

  // Subtitle per potongan kata; lama tiap baris persis sama dengan "durasi".
  function* say(index: number): ThreadGenerator {
    const {text, durasi} = lines[index];
    const chunks = text.split('|');
    const weight = (c: string) => c.length + 5;
    const sum = chunks.reduce((n, c) => n + weight(c), 0);
    for (const chunk of chunks) {
      const span = (durasi * weight(chunk)) / sum;
      sub().text(chunk);
      sub().scale(0.86);
      yield* sub().scale(1, 0.12, easeOutCubic);
      yield* waitFor(span - 0.12);
    }
  }
  const beat = (index: number, ...anim: ThreadGenerator[]) =>
    all(say(index), ...anim);

  yield time(total, total, linear);

  // ---------- 1. Hook: notifikasi gaji ----------
  const phone = createRef<Node>();
  const saldo = createRef<Rect>();
  const hook = createRef<Node>();
  const notif = createSignal(0);
  const makePhone = () => (
    <>
      <Rect width={620} height={860} radius={70} fill={INK} />
      <Rect width={576} height={816} radius={50} fill={'#FFD9A8'} clip>
        <Circle x={170} y={330} size={620} fill={CORAL} opacity={0.35} />
        <Circle x={-210} y={400} size={460} fill={PURPLE} opacity={0.35} />
      </Rect>
      <Rect y={-376} width={170} height={36} radius={18} fill={INK} />
      {GAJI.map((nilai, i) => (
        <Node
          y={() => -278 + Math.max(0, notif() - i) * 126}
          opacity={() => Math.max(0, Math.min(1, notif() - i + 1))}
          scale={() => 0.8 + 0.2 * Math.max(0, Math.min(1, notif() - i + 1))}
        >
          <Rect width={524} height={112} radius={28} fill={'#ffffff'} />
          <Rect x={-206} width={68} height={68} radius={18} fill={TEAL} />
          <Txt text={'Rp'} x={-206} y={2} fontSize={34} fontWeight={900} fill={'#ffffff'} />
          <Txt text={i ? 'Gaji naik' : 'Gaji masuk'} x={-152} y={-22} offset={[-1, 0]} fontSize={30} fontWeight={600} fill={'#5F5E5A'} />
          <Txt text={nilai} x={-152} y={20} offset={[-1, 0]} fontSize={42} fontWeight={900} fill={TEAL} />
        </Node>
      ))}
    </>
  );
  world().add(
    <>
      <Node ref={phone} y={-190}>
        {makePhone()}
        <Rect ref={saldo} y={300} width={524} height={140} radius={28} fill={INK}>
          <Txt text={'Tabungan'} x={-230} y={-34} offset={[-1, 0]} fontSize={32} fontWeight={600} fill={'#D3D1C7'} />
          <Txt text={'Rp2.000.000'} x={-230} y={22} offset={[-1, 0]} fontSize={56} fontWeight={900} fill={'#ffffff'} />
        </Rect>
        <Txt text={'angka hanya ilustrasi'} y={462} fontSize={28} fill={'#5F5E5A'} />
      </Node>
      <Node ref={hook} y={-690} rotation={-3}>
        <Stiker text={'GAJI NAIK 3 KALI'} color={AMBER} size={66} />
      </Node>
    </>,
  );
  const hook2 = createRef<Node>();
  world().add(
    <Node ref={hook2} y={-60} rotation={3} scale={0}>
      <Stiker text={'TABUNGAN SEGITU AJA?'} color={CORAL} fg={'#ffffff'} size={58} />
    </Node>,
  );

  yield* beat(
    0,
    chain(
      waitFor(0.4),
      notif(1, 0.35, easeOutCubic),
      waitFor(0.3),
      notif(2, 0.35, easeOutCubic),
      waitFor(0.3),
      notif(3, 0.35, easeOutCubic),
    ),
  );
  yield* beat(
    1,
    chain(
      saldo().scale(1.12, 0.2, easeOutBack),
      saldo().rotation(-3, 0.08),
      saldo().rotation(3, 0.08),
      saldo().rotation(0, 0.08),
      saldo().scale(1, 0.2),
    ),
    delay(1.1, hook2().scale(1, 0.35, easeOutBack)),
  );

  // ---------- 2. Rina + kotak misteri ----------
  const lantai = createRef<Node>();
  const rina = createRef<Node>();
  const kotak = createRef<Node>();
  world().add(
    <Node ref={lantai} opacity={0}>
      <Line points={[[-620, LANTAI], [620, LANTAI]]} stroke={INK} lineWidth={8} />
    </Node>,
  );
  lantai().moveToBottom();
  world().add(
    <>
      <Node ref={rina} x={0} y={LANTAI} scale={0}>
        <Rina time={time} mood={mood} arm={arm} />
      </Node>
      <Node ref={kotak} y={-160} scale={0}>
        <Kotak open={open} rotation={() => Math.sin(time() * 5) * 3 * (1 - open())} />
      </Node>
    </>,
  );
  const nama = createRef<Node>();
  world().add(
    <Node ref={nama} y={-430} rotation={-2} scale={0}>
      <Stiker text={'RINA · 29 TH · KARYAWAN'} color={'#ffffff'} size={50} />
    </Node>,
  );
  mood('biasa');
  yield* beat(
    2,
    phone().y(-1700, 0.45, easeInCubic),
    hook().y(-2200, 0.45, easeInCubic),
    hook2().scale(0, 0.25),
    lantai().opacity(1, 0.4),
    delay(0.35, rina().scale(1.25, 0.45, easeOutBack)),
    delay(0.6, nama().scale(1, 0.35, easeOutBack)),
  );
  yield* beat(
    3,
    nama().scale(0, 0.2),
    rina().scale(0, 0.25),
    rays().opacity(1, 0.4),
    bg().fill('#FBD58F', 0.4),
    delay(0.2, kotak().scale(1.7, 0.5, easeOutBack)),
    delay(
      2.35,
      all(
        kotak().position([380, -610], 0.6, easeInOutCubic),
        kotak().scale(0.46, 0.6, easeInOutCubic),
        rays().opacity(0, 0.5),
        bg().fill(CREAM, 0.5),
      ),
    ),
  );

  // ---------- 3. Rina membangun dari puncak ----------
  const t3 = createRef<Node>();
  const poles = createRef<Node>();
  const g1 = createRef<Node>();
  const g2 = createRef<Node>();
  rina().x(-350);
  world().add(
    <>
      <Node ref={poles} opacity={0}>
        <Line points={[[PX - 62, LANTAI], [PX - 52, TY[3] + 88]]} stroke={INK} lineWidth={12} lineCap={'round'} />
        <Line points={[[PX + 62, LANTAI], [PX + 52, TY[3] + 88]]} stroke={INK} lineWidth={12} lineCap={'round'} />
      </Node>
      <Node ref={g1} opacity={0} x={PX} y={TY[1]}>
        <Tingkat level={1} ghost />
      </Node>
      <Node ref={g2} opacity={0} x={PX} y={TY[2]}>
        <Tingkat level={2} ghost />
      </Node>
      <Node ref={t3} x={PX} y={-1300}>
        <Tingkat level={3} />
      </Node>
    </>,
  );
  const wobble = createSignal(0);
  const label = createRef<Node>();
  world().add(
    <Node ref={label} x={-60} y={-480} scale={0} rotation={-2}>
      <Stiker text={'INVESTASI DULU!'} color={PURPLE} fg={'#ffffff'} size={60} />
    </Node>,
  );
  mood('senang');
  yield* beat(
    4,
    rina().scale(1, 0.4, easeOutBack),
    arm(1, 0.5),
    delay(0.5, poles().opacity(1, 0.3)),
    delay(0.9, t3().y(TY[3], 0.7, easeOutBounce)),
    delay(1.5, label().scale(1, 0.35, easeOutBack)),
  );
  t3().rotation(() => Math.sin(time() * 6) * wobble());
  yield* beat(
    5,
    label().scale(0, 0.2),
    arm(0, 0.3),
    wobble(2, 1),
    delay(0.2, g2().opacity(1, 0.3)),
  );
  mood('biasa');
  yield* beat(6, wobble(4, 2), delay(0.3, g1().opacity(1, 0.3)));

  // ---------- 4. Darurat datang ----------
  const d1 = createRef<Node>();
  const d2 = createRef<Node>();
  world().add(
    <>
      <Node ref={d1} x={90} y={-1200} rotation={-6}>
        <Darurat text={'Motor rusak'} />
      </Node>
      <Node ref={d2} x={150} y={-1200} rotation={5}>
        <Darurat text={'Ibu sakit'} />
      </Node>
    </>,
  );
  const gelap = all(
    bg().fill(MALAM, 0.4),
    sub().fill('#ffffff', 0.4),
  );
  mood('sedih');
  yield* beat(
    7,
    gelap,
    delay(0.4, d1().y(-362, 0.45, easeInCubic)),
    delay(0.85, chain(shake(14, 0.05), shake(0, 0.4))),
    delay(0.85, wobble(8, 0.4)),
  );
  yield* beat(
    8,
    delay(0.3, d2().y(-488, 0.4, easeInCubic)),
    delay(0.7, chain(shake(18, 0.05), shake(0, 0.5))),
    delay(0.7, wobble(12, 0.6)),
  );
  const miring = Math.sin(time() * 6) * wobble();
  t3().rotation(miring);
  yield* beat(
    9,
    t3().rotation(118, 0.75, easeInCubic),
    t3().x(PX + 170, 0.75),
    t3().y(LANTAI - 62, 0.75, easeOutBounce),
    poles().opacity(0, 0.4),
    delay(0.6, chain(shake(24, 0.05), shake(0, 0.6))),
    delay(0.3, all(d1().y(-1300, 0.5), d2().y(-1300, 0.5))),
    delay(0.9, all(g1().opacity(0, 0.4), g2().opacity(0, 0.4))),
  );
  const nol = createRef<Node>();
  world().add(
    <Node ref={nol} x={40} y={-400} scale={0} rotation={-3}>
      <Stiker text={'BALIK KE NOL'} color={CORAL} fg={'#ffffff'} size={74} />
    </Node>,
  );
  yield* beat(10, delay(0.3, nol().scale(1, 0.35, easeOutBack)));

  // ---------- 5. Kotak dibuka ----------
  yield* beat(
    11,
    nol().scale(0, 0.2),
    rina().scale(0, 0.25),
    t3().scale(0, 0.25),
    lantai().opacity(0, 0.25),
    kotak().position([0, 20], 0.7, easeInOutCubic),
    kotak().scale(1.45, 0.7, easeInOutCubic),
  );
  const jawab = createRef<Node>();
  world().add(
    <Node ref={jawab} y={-60} scale={0} rotation={-3}>
      <Stiker text={'URUTANNYA\nKEBALIK!'} color={'#ffffff'} size={104} />
    </Node>,
  );
  yield* beat(
    12,
    bg().fill('#FBD58F', 0.3),
    sub().fill(INK, 0.3),
    rays().opacity(1, 0.3),
    open(1, 0.45, easeOutBack),
    delay(0.2, all(jawab().scale(1, 0.45, easeOutBack), jawab().y(-420, 0.5, easeOutCubic))),
  );

  // ---------- 6. Bangun ulang dari bawah ----------
  const b1 = createRef<Node>();
  const b2 = createRef<Node>();
  const b3 = createRef<Node>();
  const panah = createRef<Node>();
  world().add(
    <>
      <Node ref={b1} x={PX} y={-1400}><Tingkat level={1} /></Node>
      <Node ref={b2} x={PX} y={-1400}><Tingkat level={2} /></Node>
      <Node ref={b3} x={PX} y={-1400}><Tingkat level={3} /></Node>
      <Node ref={panah} x={PX} y={-40} opacity={0}>
        <Line points={[[0, 220], [0, -200]]} stroke={TEAL} lineWidth={34} endArrow arrowSize={84} lineCap={'round'} />
      </Node>
    </>,
  );
  mood('biasa');
  yield* beat(
    13,
    jawab().scale(0, 0.25),
    kotak().scale(0, 0.25),
    rays().opacity(0, 0.3),
    bg().fill(CREAM, 0.3),
    lantai().opacity(1, 0.3),
    delay(0.2, rina().scale(1, 0.4, easeOutBack)),
    delay(0.4, panah().opacity(1, 0.3)),
    delay(0.4, panah().y(-90, 1.2, easeInOutCubic)),
  );
  mood('senang');

  const pasang = (
    index: number,
    tingkat: Node,
    y: number,
    judul: string,
    isi: string,
    warna: string,
  ) => {
    const atas = createRef<Node>();
    const bawah = createRef<Node>();
    const {durasi} = lines[index];
    world().add(
      <>
        <Node ref={atas} y={-580} scale={0} rotation={-2}>
          <Stiker text={judul} color={warna} fg={warna === AMBER ? INK : '#ffffff'} size={62} />
        </Node>
        <Node ref={bawah} y={-440} scale={0} rotation={1.5}>
          <Stiker text={isi} color={'#ffffff'} size={46} />
        </Node>
      </>,
    );
    return beat(
      index,
      tingkat.y(y, 0.65, easeOutBounce),
      chain(arm(1, 0.3), waitFor(0.6), arm(0, 0.4)),
      delay(0.3, chain(shake(8, 0.05), shake(0, 0.25))),
      delay(0.4, atas().scale(1, 0.35, easeOutBack)),
      delay(durasi * 0.45, bawah().scale(1, 0.35, easeOutBack)),
      delay(durasi * 0.45, chain(tingkat.scale(1.06, 0.15), tingkat.scale(1, 0.2))),
      delay(durasi - 0.2, all(atas().scale(0, 0.2), bawah().scale(0, 0.2))),
    );
  };
  yield panah().opacity(0, 0.25);
  yield* pasang(14, b1(), TY[1], 'LEVEL 1: CASHFLOW', 'Uang masuk & keluar', TEAL);
  yield* pasang(15, b2(), TY[2], 'LEVEL 2: RISIKO', 'Dana darurat + proteksi', AMBER);
  yield* pasang(16, b3(), TY[3], 'LEVEL 3: WEALTH', 'Investasi rutin', PURPLE);

  // ---------- 7. Darurat datang lagi, piramida bertahan ----------
  const tameng = createRef<Node>();
  world().add(
    <Node ref={tameng} x={PX} y={-50} scale={0} opacity={0.92}>
      <Path
        data={'M -400 276 C -400 -120 -240 -330 0 -330 C 240 -330 400 -120 400 276'}
        stroke={TEAL}
        lineWidth={22}
        lineCap={'round'}
        fill={'#1D9E7522'}
      />
    </Node>,
  );
  tameng().moveToBottom();
  d1().position([-60, -1200]);
  d2().position([190, -1200]);
  mood('biasa');
  yield* beat(
    17,
    bg().fill(MALAM, 0.35),
    sub().fill('#ffffff', 0.35),
    tameng().scale(1, 0.5, easeOutBack),
    delay(
      0.7,
      chain(
        d1().y(-440, 0.4, easeInCubic),
        all(d1().position([-900, -900], 0.6, easeOutCubic), d1().rotation(-120, 0.6)),
      ),
    ),
    delay(
      1.05,
      chain(
        d2().y(-440, 0.4, easeInCubic),
        all(d2().position([1000, -900], 0.5, easeOutCubic), d2().rotation(120, 0.5)),
      ),
    ),
  );
  mood('senang');
  const kokoh = createRef<Node>();
  world().add(
    <Node ref={kokoh} x={0} y={-590} scale={0} rotation={-2}>
      <Stiker text={'TETAP BERDIRI'} color={TEAL} fg={'#ffffff'} size={72} />
    </Node>,
  );
  yield* beat(
    18,
    bg().fill(CREAM, 0.6),
    sub().fill(INK, 0.6),
    arm(1, 0.4, easeOutBack),
    delay(0.3, kokoh().scale(1, 0.35, easeOutBack)),
    delay(1.7, tameng().opacity(0, 0.4)),
  );

  // ---------- 8. CTA, lalu kembali ke HP supaya video menyambung ----------
  const tanya = createRef<Node>();
  world().add(
    <Node ref={tanya} x={0} y={-560} scale={0} rotation={-2}>
      <Stiker text={'KAMU DI\nLEVEL MANA?'} color={'#ffffff'} size={78} />
    </Node>,
  );
  const pulse = (n: Node) =>
    chain(n.scale(1.08, 0.18), n.scale(1, 0.18));
  yield* beat(
    19,
    kokoh().scale(0, 0.2),
    arm(0, 0.3),
    delay(0.15, tanya().scale(1, 0.35, easeOutBack)),
    delay(0.7, chain(pulse(b1()), pulse(b2()), pulse(b3()))),
  );
  const komen = createRef<Node>();
  world().add(
    <Node ref={komen} y={-560} scale={0} rotation={-2}>
      <Stiker text={'Komen: PIRAMIDA'} color={AMBER} size={84} />
    </Node>,
  );
  yield* beat(
    20,
    tanya().scale(0, 0.2),
    delay(0.15, komen().scale(1, 0.4, easeOutBack)),
    arm(1, 0.4),
    delay(1.2, pulse(komen())),
    delay(2.1, pulse(komen())),
  );

  sub().text('');
  notif(0);
  phone().y(1500);
  hook().y(-1500);
  phone().moveToTop();
  hook().moveToTop();
  yield* all(
    phone().y(-190, 0.5, easeOutCubic),
    hook().y(-690, 0.5, easeOutCubic),
    komen().scale(0, 0.2),
    rina().y(1500, 0.4, easeInCubic),
    lantai().opacity(0, 0.3),
    ...[b1(), b2(), b3()].map(n => n.y(n.y() + 1400, 0.4, easeInCubic)),
  );
});
