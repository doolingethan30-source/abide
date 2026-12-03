import { ReactNode } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';
import type { ColorName } from '@/theme/tokens';

/**
 * Abide's illustration set: botanical line drawings, one fine stroke with a
 * whisper of tint, like an engraving in a devotional journal. Used sparingly:
 * page headers, empty states, season cards and the partner view. Never emoji.
 *
 * Each motif is drawn on a 120 × 120 canvas.
 */
export type Motif = 'sprig' | 'olive' | 'lily' | 'bloom' | 'moon' | 'seed' | 'fern' | 'nest' | 'sun' | 'branch';

export const MOTIFS: Motif[] = ['sprig', 'olive', 'lily', 'bloom', 'moon', 'seed', 'fern', 'nest', 'sun', 'branch'];

interface Ink {
  stroke: string;
  fill: string;
  accent: string;
  w: number;
}

/** A leaf from (x, y) pointing at `angle` degrees (0 = up), with a midrib. */
function leaf(x: number, y: number, len: number, angle: number, ink: Ink, width = 0.42, key?: string | number) {
  const w = len * width;
  return (
    <G key={key} transform={`translate(${x} ${y}) rotate(${angle})`}>
      <Path d={`M0 0 C ${w} ${-len * 0.25} ${w * 0.8} ${-len * 0.75} 0 ${-len} C ${-w * 0.8} ${-len * 0.75} ${-w} ${-len * 0.25} 0 0 Z`} fill={ink.fill} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />
      <Path d={`M0 ${-len * 0.08} L0 ${-len * 0.86}`} stroke={ink.stroke} strokeWidth={ink.w * 0.6} strokeLinecap="round" opacity={0.7} />
    </G>
  );
}

function petal(cx: number, cy: number, len: number, angle: number, ink: Ink, key: number) {
  const w = len * 0.55;
  return (
    <Path
      key={key}
      transform={`translate(${cx} ${cy}) rotate(${angle})`}
      d={`M0 0 C ${w} ${-len * 0.3} ${w * 0.7} ${-len} 0 ${-len} C ${-w * 0.7} ${-len} ${-w} ${-len * 0.3} 0 0 Z`}
      fill={ink.fill}
      stroke={ink.stroke}
      strokeWidth={ink.w}
      strokeLinejoin="round"
    />
  );
}

const dot = (x: number, y: number, r: number, color: string, key: string) => <Circle key={key} cx={x} cy={y} r={r} fill={color} />;

function draw(m: Motif, ink: Ink): ReactNode {
  const stem = (d: string, key = 'stem') => <Path key={key} d={d} stroke={ink.stroke} strokeWidth={ink.w} fill="none" strokeLinecap="round" />;
  switch (m) {
    case 'sprig':
      return [
        stem('M60 112 C 58 86 62 62 60 14'),
        ...[[60, 96, 24, -42], [60, 84, 26, 40], [60, 70, 24, -40], [60, 58, 24, 42], [61, 44, 20, -38], [60, 33, 18, 36]].map(([x, y, l, a], i) => leaf(x, y, l, a, ink, 0.42, i)),
        leaf(60, 18, 14, 0, ink, 0.45, 'tip'),
      ];
    case 'olive':
      return [
        stem('M18 100 C 40 84 70 62 104 22'),
        ...[[30, 91, 22, -70], [40, 84, 24, 160], [52, 74, 24, -60], [62, 66, 22, 150], [74, 54, 22, -55], [84, 44, 20, 145], [95, 32, 18, -40]].map(([x, y, l, a], i) => leaf(x, y, l, a, ink, 0.3, i)),
        <G key="fruit">
          <Path d="M44 92 C 50 92 54 98 50 104 C 46 108 38 104 40 98 C 40 95 42 92 44 92 Z" fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} />
          <Path d="M70 74 C 76 74 80 80 76 86 C 72 90 64 86 66 80 C 66 77 68 74 70 74 Z" fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} />
        </G>,
      ];
    case 'lily':
      // a tulip-like cup, upright, with two long leaves
      return [
        stem('M60 114 C 60 94 58 74 60 52'),
        <Path key="lf1" d="M60 108 C 44 96 36 80 38 62 C 50 74 58 88 60 108 Z" fill={ink.fill} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
        <Path key="lf2" d="M60 100 C 74 90 82 76 82 60 C 70 70 62 82 60 100 Z" fill={ink.fill} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
        <Path key="cupL" d="M60 54 C 46 52 40 40 42 22 C 50 26 56 32 60 40 Z" fill={ink.fill} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
        <Path key="cupR" d="M60 54 C 74 52 80 40 78 22 C 70 26 64 32 60 40 Z" fill={ink.fill} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
        <Path key="cupC" d="M60 54 C 52 46 52 30 60 16 C 68 30 68 46 60 54 Z" fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
      ];
    case 'bloom':
      return [
        stem('M60 114 C 58 96 62 80 60 62'),
        leaf(60, 100, 26, -50, ink, 0.4, 'l1'),
        leaf(60, 90, 22, 46, ink, 0.4, 'l2'),
        ...Array.from({ length: 7 }, (_, i) => petal(60, 44, 26, (360 / 7) * i, ink, i)),
        <Circle key="c" cx={60} cy={44} r={8} fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} />,
        ...[0, 1, 2, 3, 4].map((i) => dot(60 + Math.cos(i * 1.26) * 4, 44 + Math.sin(i * 1.26) * 4, 1.1, ink.stroke, `d${i}`)),
      ];
    case 'moon':
      return [
        <Path key="moon" d="M70 18 A 34 34 0 1 0 98 74 A 28 28 0 1 1 70 18 Z" fill={ink.fill} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
        stem('M20 112 C 26 96 30 88 40 80', 'sp'),
        leaf(26, 100, 16, -60, ink, 0.45, 'l1'),
        leaf(32, 90, 15, 40, ink, 0.45, 'l2'),
        leaf(38, 82, 13, -20, ink, 0.45, 'l3'),
        ...[[96, 26, 2.2], [104, 44, 1.5], [22, 30, 1.8], [36, 16, 1.2]].map(([x, y, r], i) => dot(x, y, r, ink.accent, `s${i}`)),
      ];
    case 'seed':
      return [
        <Path key="soil" d="M14 104 C 40 98 80 98 106 104" stroke={ink.stroke} strokeWidth={ink.w} fill="none" strokeLinecap="round" />,
        <Path key="seed" d="M60 108 C 48 108 44 98 50 90 C 54 86 66 86 70 90 C 76 98 72 108 60 108 Z" fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} />,
        stem('M60 88 C 60 70 58 56 62 40'),
        leaf(61, 58, 30, -54, ink, 0.48, 'l1'),
        leaf(62, 46, 26, 50, ink, 0.48, 'l2'),
        leaf(62, 42, 14, 0, ink, 0.5, 'tip'),
      ];
    case 'fern':
      return [
        stem('M30 112 C 50 84 70 54 92 16'),
        ...Array.from({ length: 9 }, (_, i) => {
          const t = i / 9;
          const x = 30 + (92 - 30) * t + 2;
          const y = 112 - (112 - 16) * t - 4;
          const l = 22 - i * 1.6;
          return [leaf(x, y, l, -62 + i, ink, 0.36, `a${i}`), leaf(x, y, l * 0.92, 92 - i * 2, ink, 0.36, `b${i}`)];
        }).flat(),
      ];
    case 'nest':
      return [
        <Path key="n1" d="M18 70 C 30 100 90 100 102 70" stroke={ink.stroke} strokeWidth={ink.w} fill={ink.fill} strokeLinecap="round" />,
        <Path key="n2" d="M22 76 C 40 92 80 92 98 76 M26 84 C 46 96 76 96 94 84 M30 72 C 50 80 72 80 92 72" stroke={ink.stroke} strokeWidth={ink.w * 0.7} fill="none" strokeLinecap="round" />,
        <Path key="heart" d="M60 66 C 48 56 46 44 54 40 C 58 38 60 42 60 44 C 60 42 62 38 66 40 C 74 44 72 56 60 66 Z" fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} strokeLinejoin="round" />,
        leaf(102, 70, 18, 60, ink, 0.45, 'l1'),
        leaf(18, 70, 18, -60, ink, 0.45, 'l2'),
      ];
    case 'sun':
      return [
        <Path key="hz" d="M10 92 L110 92" stroke={ink.stroke} strokeWidth={ink.w} strokeLinecap="round" />,
        <Path key="sun" d="M30 92 A 30 30 0 0 1 90 92 Z" fill={ink.accent} stroke={ink.stroke} strokeWidth={ink.w} />,
        ...Array.from({ length: 7 }, (_, i) => {
          const a = Math.PI + (Math.PI / 6) * i;
          return <Path key={`r${i}`} d={`M${60 + Math.cos(a) * 38} ${92 + Math.sin(a) * 38} L${60 + Math.cos(a) * 50} ${92 + Math.sin(a) * 50}`} stroke={ink.stroke} strokeWidth={ink.w} strokeLinecap="round" />;
        }),
        <Path key="w" d="M24 104 C 40 100 52 108 66 104 C 78 100 88 106 98 104" stroke={ink.stroke} strokeWidth={ink.w * 0.7} fill="none" strokeLinecap="round" />,
      ];
    case 'branch':
      return [
        stem('M8 40 C 40 46 70 40 112 24'),
        ...[[24, 42, 20, 150], [38, 43, 22, 200], [56, 41, 20, 145], [72, 37, 22, 205], [90, 31, 18, 150]].map(([x, y, l, a], i) => leaf(x, y, l, a, ink, 0.42, i)),
        leaf(50, 84, 16, 120, ink, 0.45, 'f1'),
        leaf(84, 102, 14, 210, ink, 0.45, 'f2'),
      ];
  }
}

/**
 * A botanical line drawing in theme colours.
 * `tone` picks the ink: sage (growth), blush (mauve, tenderness) or lavender (rest).
 */
export function Botanical({ motif, size = 96, tone = 'sage', opacity = 1 }: { motif: Motif; size?: number; tone?: 'sage' | 'blush' | 'lavender'; opacity?: number }) {
  const { colors: c, partnerLook } = useTheme();
  // His side: a mountain range and a low sun instead of flowers.
  if (partnerLook) {
    const ink = c[tone === 'blush' ? 'blushDeep' : tone === 'lavender' ? 'lavenderInk' : 'sageInk'];
    return (
      <Svg width={size} height={size} viewBox="0 0 120 120" opacity={opacity} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
        <Circle cx={84} cy={34} r={10} fill="none" stroke={ink} strokeWidth={1.8} />
        <Path d="M8 100 L40 56 L56 76 L76 44 L112 100 Z" fill={c[tone]} stroke={ink} strokeWidth={1.8} strokeLinejoin="round" />
        <Path d="M68 56 L76 44 L84 56" fill="none" stroke={ink} strokeWidth={1.8} strokeLinejoin="round" />
        <Path d="M8 100 H112" stroke={ink} strokeWidth={1.8} strokeLinecap="round" />
      </Svg>
    );
  }
  const ink: Record<string, [ColorName, ColorName, ColorName]> = {
    sage: ['sageInk', 'sage', 'blushDeep'],
    blush: ['blushDeep', 'blush', 'sageDeep'],
    lavender: ['lavenderInk', 'lavender', 'blushDeep'],
  };
  const [s, f, a] = ink[tone];
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120" opacity={opacity} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {draw(motif, { stroke: c[s], fill: c[f], accent: c[a], w: 1.6 })}
    </Svg>
  );
}
