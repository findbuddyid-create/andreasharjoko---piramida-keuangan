/** @jsxImportSource @revideo/2d/lib */
import {Layout, Line, Rect, Txt, makeScene2D} from '@revideo/2d';
import {
  all,
  createRef,
  createRefArray,
  easeOutBack,
  easeOutCubic,
  useScene,
  waitFor,
} from '@revideo/core';
import contoh from '../../videos/contoh.json';

type Video = typeof contoh;

// Warna sama dengan halaman assessment; urutan: level 1 (bawah) ke 3 (puncak).
const COLORS = ['#1D9E75', '#EF9F27', '#7F77DD'];
const FONT = 'Inter, Arial, sans-serif';
const TOP = -330;
const TIER = 270;
const GAP = 14;
const SLOPE = 0.52;

export default makeScene2D('piramida', function* (view) {
  const data = useScene().variables.get<Video>('video', contoh)();
  const hook = createRef<Layout>();
  const heading = createRef<Txt>();
  const cta = createRef<Layout>();
  const tiers = createRefArray<Line>();
  const labels = createRefArray<Layout>();

  view.fill('#F1EFE8');
  view.fontFamily(FONT);

  view.add(
    <>
      <Layout ref={hook} layout direction={'column'} gap={44} width={900}>
        <Txt
          text={data.hook}
          fontSize={104}
          lineHeight={122}
          fontWeight={800}
          fill={'#2C2C2A'}
          textWrap
        />
        <Txt
          text={data.subhook}
          fontSize={54}
          lineHeight={72}
          fill={'#5F5E5A'}
          textWrap
        />
      </Layout>
      <Txt
        ref={heading}
        y={-560}
        width={900}
        textAlign={'center'}
        textWrap
        fontSize={76}
        lineHeight={92}
        fontWeight={800}
        fill={'#2C2C2A'}
        opacity={0}
        text={'Bangun dari bawah'}
      />
    </>,
  );

  data.levels.slice(0, 3).forEach((_, i) => {
    const row = 2 - i;
    const y0 = row * TIER;
    const y1 = y0 + TIER - GAP;
    view.add(
      <Line
        ref={tiers}
        y={TOP}
        closed
        fill={COLORS[i]}
        opacity={0}
        points={[
          [-y0 * SLOPE, y0],
          [y0 * SLOPE, y0],
          [y1 * SLOPE, y1],
          [-y1 * SLOPE, y1],
        ]}
      >
        <Txt
          text={String(i + 1)}
          y={(y0 + y1) / 2 + (row === 0 ? 40 : 0)}
          fontSize={96}
          fontWeight={800}
          fill={i === 1 ? '#2C2C2A' : '#ffffff'}
        />
      </Line>,
    );
  });

  // Keterangan level tampil bergantian di bawah piramida.
  for (const [i, level] of data.levels.slice(0, 3).entries()) {
    view.add(
      <Layout
        ref={labels}
        layout
        direction={'column'}
        alignItems={'center'}
        gap={16}
        y={630}
        width={920}
        opacity={0}
      >
        <Txt
          text={`${i + 1}. ${level.title}`}
          fontSize={72}
          fontWeight={800}
          fill={'#2C2C2A'}
          textAlign={'center'}
          textWrap
        />
        <Txt
          text={level.desc}
          fontSize={46}
          lineHeight={62}
          fill={'#5F5E5A'}
          textAlign={'center'}
          textWrap
        />
      </Layout>,
    );
  }

  view.add(
    <Layout ref={cta} y={630} opacity={0} scale={0.8}>
      <Rect layout fill={'#2C2C2A'} radius={28} padding={[38, 64]}>
        <Txt text={data.cta} fontSize={60} fontWeight={800} fill={'#ffffff'} />
      </Rect>
    </Layout>,
  );

  // Hook langsung terlihat di frame pertama supaya aman jadi thumbnail.
  yield* waitFor(2.4);
  yield* all(
    hook().opacity(0, 0.35),
    hook().y(-120, 0.35),
    heading().opacity(1, 0.4),
  );

  for (let i = 0; i < tiers.length; i++) {
    tiers[i].y(TOP - 120);
    yield* all(
      tiers[i].opacity(1, 0.3),
      tiers[i].y(TOP, 0.5, easeOutCubic),
      labels[i].opacity(1, 0.4),
    );
    yield* waitFor(1.5);
    yield* labels[i].opacity(0, 0.2);
  }

  yield* heading().opacity(0, 0.2);
  heading().text(data.ctaTitle);
  yield* all(
    heading().opacity(1, 0.3),
    cta().opacity(1, 0.3),
    cta().scale(1, 0.5, easeOutBack),
  );
  yield* waitFor(2);
});
