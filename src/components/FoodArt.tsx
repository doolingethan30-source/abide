import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/theme/ThemeProvider';

import type { FoodKind } from '@/domain/foodKind';

/** A small flat illustration of a food, in soft colours. Decorative. */
export function FoodArt({ kind, size = 56 }: { kind: FoodKind; size?: number }) {
  const { solid: c } = useTheme();
  const leaf = c.sageInk;
  const sage = c.sage;
  const rose = c.blushDeep;
  const blush = c.blush;
  const lav = c.lavenderInk;
  const lavS = c.lavender;
  const ink = c.text;
  const cream = c.surfaceRaised;
  const sw = 1.6;
  const line = { stroke: ink, strokeWidth: sw, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  let art;
  switch (kind) {
    case 'greens':
      art = (<G><Path d="M24 40V22" {...line} fill="none" /><Path d="M24 24c-9 0-13-7-13-14 8 0 13 5 13 14z" fill={sage} {...line} /><Path d="M24 28c8 0 12-6 12-12-7 0-12 4-12 12z" fill={leaf} fillOpacity={0.55} {...line} /><Path d="M14 40h20" {...line} fill="none" /></G>);
      break;
    case 'egg':
      art = (<G><Ellipse cx="24" cy="26" rx="14" ry="12" fill={cream} {...line} /><Circle cx="24" cy="26" r="6" fill="#F2C265" {...line} /></G>);
      break;
    case 'fish':
      art = (<G><Path d="M6 24c6-9 16-10 24-3l8-6v18l-8-6c-8 7-18 6-24-3z" fill={blush} {...line} /><Circle cx="14" cy="22" r="1.5" fill={ink} /></G>);
      break;
    case 'avocado':
      art = (<G><Path d="M24 6c6 0 7 8 11 14 4 7 0 18-11 18S9 27 13 20c4-6 5-14 11-14z" fill={leaf} fillOpacity={0.65} {...line} /><Path d="M24 14c4 0 5 6 8 10 2 5-1 11-8 11s-10-6-8-11c3-4 4-10 8-10z" fill="#E7E8A8" {...line} /><Circle cx="24" cy="28" r="5" fill="#B98962" {...line} /></G>);
      break;
    case 'berries':
      art = (<G><Circle cx="17" cy="29" r="8" fill={rose} fillOpacity={0.8} {...line} /><Circle cx="31" cy="27" r="8" fill={lav} fillOpacity={0.7} {...line} /><Path d="M17 21c0-5 3-8 6-9M31 19c0-4 1-6 3-8" {...line} fill="none" /><Path d="M21 12l5-3 1 5z" fill={leaf} {...line} /></G>);
      break;
    case 'tea':
      art = (<G><Path d="M10 20h24v8a10 10 0 0 1-10 10h-4a10 10 0 0 1-10-10z" fill={lavS} {...line} /><Path d="M34 22h3a4 4 0 0 1 0 8h-3" {...line} fill="none" /><Path d="M18 15c0-3 3-3 3-6M26 15c0-3 3-3 3-6" {...line} fill="none" /></G>);
      break;
    case 'nuts':
      art = (<G><Ellipse cx="18" cy="26" rx="8" ry="11" fill="#D9B28A" transform="rotate(-20 18 26)" {...line} /><Ellipse cx="31" cy="27" rx="7" ry="10" fill="#C79C73" transform="rotate(20 31 27)" {...line} /><Path d="M18 17c-1 6-1 12 0 18" {...line} fill="none" /></G>);
      break;
    case 'oats':
      art = (<G><Path d="M8 24h32a16 14 0 0 1-32 0z" fill={cream} {...line} /><Path d="M14 22c2-6 6-8 10-8s8 2 10 8z" fill="#E8D3A8" {...line} /><Circle cx="20" cy="19" r="2" fill={rose} /><Circle cx="28" cy="18" r="2" fill={lav} /></G>);
      break;
    case 'potato':
      art = (<G><Path d="M8 26c0-8 9-14 18-13 9 1 14 7 12 14-2 7-12 10-20 8-6-2-10-4-10-9z" fill="#E3A582" {...line} /><Path d="M16 24l4 2M26 30l4 1M28 20l3 2" {...line} fill="none" /></G>);
      break;
    case 'beans':
      art = (<G><Path d="M10 30c-4-8 4-18 14-18s12 8 8 14-14 10-22 4z" fill="#C98F7F" {...line} /><Path d="M16 28c4 2 9-1 11-5" {...line} fill="none" /><Circle cx="32" cy="32" r="5" fill="#E0B79C" {...line} /></G>);
      break;
    case 'chocolate':
      art = (<G><Rect x="9" y="12" width="30" height="24" rx="5" fill="#8A5A4E" {...line} /><Path d="M24 12v24M9 24h30" {...line} fill="none" stroke={cream} strokeOpacity={0.6} /></G>);
      break;
    case 'banana':
      art = (<G><Path d="M10 14c0 12 9 20 22 20 4 0 7-1 8-2-1-1-4-1-7-2-8-3-12-9-12-16z" fill="#F4D77A" {...line} /><Path d="M10 14l3-3" {...line} fill="none" /></G>);
      break;
    case 'citrus':
      art = (<G><Circle cx="24" cy="25" r="14" fill="#F6C98B" {...line} /><Circle cx="24" cy="25" r="10" fill="#FBE3B7" {...line} /><Path d="M24 15v20M14 25h20M17 18l14 14M31 18L17 32" {...line} fill="none" strokeOpacity={0.6} /></G>);
      break;
    case 'water':
      art = (<G><Path d="M24 8c8 10 12 15 12 21a12 12 0 0 1-24 0c0-6 4-11 12-21z" fill="#CFE3F0" {...line} /><Path d="M18 30c0 4 3 6 6 6" {...line} fill="none" /></G>);
      break;
    case 'yoghurt':
      art = (<G><Path d="M12 16h24l-3 22H15z" fill={cream} {...line} /><Path d="M12 16h24" {...line} fill="none" /><Path d="M14 24h20" stroke={rose} strokeWidth={4} strokeLinecap="round" /></G>);
      break;
    case 'meat':
      art = (<G><Path d="M10 24c0-8 8-12 16-10 8 2 12 8 10 14-2 6-10 8-18 6-6-2-8-6-8-10z" fill="#D98B84" {...line} /><Circle cx="26" cy="24" r="4" fill={cream} {...line} /></G>);
      break;
    case 'soup':
      art = (<G><Path d="M8 22h32a16 14 0 0 1-32 0z" fill={cream} {...line} /><Path d="M12 24h24" stroke="#E7B27E" strokeWidth={5} strokeLinecap="round" /><Path d="M16 18c0-3 3-3 3-6M24 18c0-3 3-3 3-6M32 18c0-3 3-3 3-6" {...line} fill="none" /></G>);
      break;
    default:
      art = (<G><Path d="M8 22h32a16 14 0 0 1-32 0z" fill={cream} {...line} /><Circle cx="18" cy="18" r="4" fill={rose} fillOpacity={0.8} {...line} /><Circle cx="28" cy="17" r="4" fill={sage} {...line} /><Circle cx="34" cy="19" r="3" fill={lavS} {...line} /></G>);
  }
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {art}
    </Svg>
  );
}
