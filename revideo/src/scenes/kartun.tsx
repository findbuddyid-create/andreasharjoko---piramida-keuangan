/** @jsxImportSource @revideo/2d/lib */
// Komponen kartun yang bisa dipakai ulang di video lain.
import type {NodeProps} from '@revideo/2d';
import {Circle, Line, Node, Path, Rect, Txt} from '@revideo/2d';
import type {SimpleSignal} from '@revideo/core';

export const INK = '#2B2A33';
export const TEAL = '#1D9E75';
export const AMBER = '#EF9F27';
export const PURPLE = '#7F77DD';
export const CORAL = '#E8674F';
export const CREAM = '#F7EFDF';
const SKIN = '#E9B48C';
const HAIR = '#3A2A2A';
const LW = 7;

export type Mood = 'senang' | 'biasa' | 'sedih';

interface RinaProps extends NodeProps {
  time: SimpleSignal<number>;
  mood: SimpleSignal<Mood>;
  /** 0 = lengan turun, 1 = lengan terangkat */
  arm: SimpleSignal<number>;
}

/** Titik (0,0) ada di telapak bawah badan, jadi tinggal ditaruh di lantai. */
export function Rina({time, mood, arm, ...props}: RinaProps) {
  const bob = () => Math.sin(time() * 2.6) * 5;
  const is = (m: Mood) => () => (mood() === m ? 1 : 0);
  const eye = () => (time() % 3.1 < 0.13 ? 0.1 : 1);
  return (
    <Node {...props}>
      <Line
        points={() => [
          [78, -170 + bob()],
          [128, -120 - arm() * 60],
          [138 + arm() * 22, -62 - arm() * 200],
        ]}
        stroke={INK}
        lineWidth={40}
        lineCap={'round'}
        lineJoin={'round'}
      />
      <Line
        points={() => [
          [78, -170 + bob()],
          [128, -120 - arm() * 60],
          [138 + arm() * 22, -62 - arm() * 200],
        ]}
        stroke={CORAL}
        lineWidth={26}
        lineCap={'round'}
        lineJoin={'round'}
      />
      <Circle
        size={42}
        fill={SKIN}
        stroke={INK}
        lineWidth={LW}
        x={() => 138 + arm() * 22}
        y={() => -56 - arm() * 212}
      />
      <Path
        data={'M -92 0 C -100 -120 -84 -214 0 -214 C 84 -214 100 -120 92 0 Z'}
        fill={CORAL}
        stroke={INK}
        lineWidth={LW}
        lineJoin={'round'}
      />
      <Path
        data={'M -30 -209 L 0 -170 L 30 -209 Z'}
        fill={'#ffffff'}
        stroke={INK}
        lineWidth={5}
        lineJoin={'round'}
      />
      <Node y={bob}>
        <Circle x={0} y={-452} size={92} fill={HAIR} stroke={INK} lineWidth={LW} />
        <Rect
          y={-292}
          width={258}
          height={236}
          radius={[128, 128, 52, 52]}
          fill={HAIR}
          stroke={INK}
          lineWidth={LW}
        />
        <Circle y={-296} width={212} height={204} fill={SKIN} stroke={INK} lineWidth={LW} />
        <Path
          data={'M -104 -304 C -100 -400 -40 -416 4 -412 C 70 -412 106 -370 104 -300 C 74 -318 40 -340 24 -372 C -10 -334 -60 -312 -104 -304 Z'}
          fill={HAIR}
        />
        <Circle x={-42} y={-288} width={20} height={26} fill={INK} scale={() => [1, eye()]} />
        <Circle x={42} y={-288} width={20} height={26} fill={INK} scale={() => [1, eye()]} />
        <Circle x={-68} y={-254} width={34} height={20} fill={CORAL} opacity={0.45} />
        <Circle x={68} y={-254} width={34} height={20} fill={CORAL} opacity={0.45} />
        <Path data={'M -26 -252 Q 0 -206 26 -252 Z'} fill={'#ffffff'} stroke={INK} lineWidth={6} lineJoin={'round'} opacity={is('senang')} />
        <Path data={'M -18 -240 L 18 -240'} stroke={INK} lineWidth={7} lineCap={'round'} opacity={is('biasa')} />
        <Path data={'M -22 -230 Q 0 -256 22 -230'} stroke={INK} lineWidth={7} lineCap={'round'} opacity={is('sedih')} />
        <Path data={'M -58 -314 L -30 -324 M 58 -314 L 30 -324'} stroke={INK} lineWidth={6} lineCap={'round'} opacity={is('sedih')} />
      </Node>
    </Node>
  );
}

interface KotakProps extends NodeProps {
  /** 0 = tertutup, 1 = terbuka */
  open: SimpleSignal<number>;
}

export function Kotak({open, ...props}: KotakProps) {
  return (
    <Node {...props}>
      <Rect y={40} width={320} height={190} radius={18} fill={AMBER} stroke={INK} lineWidth={10} />
      <Rect y={40} width={320} height={26} fill={'#C97D12'} opacity={0.55} />
      <Node x={-160} y={-55} rotation={() => -105 * open()}>
        <Rect x={160} y={-34} width={344} height={82} radius={[34, 34, 10, 10]} fill={'#F6B64B'} stroke={INK} lineWidth={10} />
      </Node>
      <Node y={() => 5 + open() * 60} opacity={() => 1 - open()}>
        <Path data={'M -26 -20 V -48 A 26 26 0 0 1 26 -48 V -20'} stroke={INK} lineWidth={13} />
        <Rect y={14} width={92} height={78} radius={14} fill={'#ffffff'} stroke={INK} lineWidth={9} />
        <Txt text={'?'} y={17} fontSize={62} fontWeight={900} fill={INK} />
      </Node>
    </Node>
  );
}

interface TingkatProps extends NodeProps {
  level: 1 | 2 | 3;
  ghost?: boolean;
}

export const TIER_H = 176;
const SLOPE = 0.62;
const TIERS = {
  1: {color: TEAL, text: 'Cashflow', size: 62, dy: 0, fg: '#ffffff'},
  2: {color: AMBER, text: 'Manajemen\nRisiko', size: 46, dy: 6, fg: INK},
  3: {color: PURPLE, text: 'Wealth\nBuilding', size: 31, dy: 40, fg: '#ffffff'},
};

/** Satu tingkat piramida, titik (0,0) di tengahnya. */
export function Tingkat({level, ghost, ...props}: TingkatProps) {
  const {color, text, size, dy, fg} = TIERS[level];
  const top = (3 - level) * TIER_H * SLOPE;
  const bottom = (4 - level) * TIER_H * SLOPE - 5;
  const h = TIER_H / 2 - 5;
  return (
    <Node {...props}>
      <Line
        closed
        points={[
          [-top, -h],
          [top, -h],
          [bottom, h],
          [-bottom, h],
        ]}
        fill={ghost ? '#00000000' : color}
        stroke={INK}
        lineWidth={ghost ? 5 : 8}
        lineDash={ghost ? [18, 16] : []}
        lineJoin={'round'}
        opacity={ghost ? 0.45 : 1}
      />
      <Txt
        text={ghost ? '?' : text}
        y={ghost ? 4 : dy}
        fontSize={ghost ? 84 : size}
        lineHeight={ghost ? 84 : size * 1.05}
        fontWeight={800}
        textAlign={'center'}
        opacity={ghost ? 0.45 : 1}
        fill={ghost ? INK : fg}
      />
    </Node>
  );
}

export function Darurat({text, ...props}: NodeProps & {text: string}) {
  return (
    <Node {...props}>
      <Rect width={350} height={116} radius={24} fill={'#ffffff'} stroke={INK} lineWidth={8} />
      <Path data={'M -126 -34 L -88 32 L -164 32 Z'} fill={CORAL} stroke={INK} lineWidth={6} lineJoin={'round'} />
      <Txt text={'!'} x={-126} y={10} fontSize={42} fontWeight={900} fill={'#ffffff'} />
      <Txt text={text} x={44} y={3} fontSize={38} fontWeight={800} fill={INK} />
    </Node>
  );
}

export function Stiker({text, color, fg = INK, size = 56, ...props}: NodeProps & {text: string; color: string; fg?: string; size?: number}) {
  return (
    <Node {...props}>
      <Rect layout padding={[size * 0.32, size * 0.62]} radius={size * 0.42} fill={color} stroke={INK} lineWidth={8}>
        <Txt text={text} fontSize={size} lineHeight={size * 1.15} fontWeight={900} fill={fg} textAlign={'center'} />
      </Rect>
    </Node>
  );
}
