import { Condition } from './weather.model';

const MINUTE = 60_000;

type Rgb = [number, number, number];
/** Colors from the top of the screen to the bottom. */
type Sky = [Rgb, Rgb, Rgb];

/** Dark enough at every hour for white text to stand out. */
const NIGHT: Sky = [
  [5, 10, 28],
  [11, 21, 51],
  [22, 36, 74],
];
const DAWN: Sky = [
  [31, 44, 92],
  [122, 74, 114],
  [190, 104, 70],
];
const DAY: Sky = [
  [23, 74, 132],
  [38, 98, 160],
  [64, 124, 178],
];
const DUSK: Sky = [
  [27, 31, 75],
  [107, 55, 103],
  [186, 82, 55],
];

/** How much each condition greys the sky, from 0 to 1. */
const GREYNESS: Partial<Record<Condition, number>> = {
  'partly cloudy': 0.2,
  cloudy: 0.65,
  foggy: 0.75,
  drizzly: 0.6,
  icy: 0.7,
  rainy: 0.7,
  snowy: 0.5,
  stormy: 0.85,
};

export interface Sun {
  sunrise: number;
  sunset: number;
}

/** Sunrise and sunset to use when the location is unknown. */
export function defaultSun(time: Date): Sun {
  const at = (hour: number) => new Date(time.getFullYear(), time.getMonth(), time.getDate(), hour).getTime();
  return { sunrise: at(6), sunset: at(19) };
}

const blend = (from: Rgb, to: Rgb, amount: number) => from.map((channel, i) => channel + (to[i] - channel) * amount) as Rgb;

function greyOut(color: Rgb, amount: number): Rgb {
  const grey = (color[0] * 0.3 + color[1] * 0.59 + color[2] * 0.11) * 0.85;
  return blend(color, [grey, grey * 1.05, grey * 1.15], amount);
}

function skyAt(time: number, { sunrise, sunset }: Sun): Sky {
  const steps: [number, Sky][] = [
    [sunrise - 60 * MINUTE, NIGHT],
    [sunrise, DAWN],
    [sunrise + 75 * MINUTE, DAY],
    [sunset - 75 * MINUTE, DAY],
    [sunset, DUSK],
    [sunset + 60 * MINUTE, NIGHT],
  ];
  const next = steps.findIndex(([start]) => time < start);
  if (next <= 0) {
    return NIGHT;
  }
  const [start, from] = steps[next - 1];
  const [end, to] = steps[next];
  return from.map((color, i) => blend(color, to[i], (time - start) / (end - start))) as Sky;
}

/** A CSS gradient of the sky at a time, greyed by the weather if there is any. */
export function skyGradient(time: number, sun: Sun, condition?: Condition): string {
  const greyness = (condition && GREYNESS[condition]) ?? 0;
  const colors = skyAt(time, sun).map(color => `rgb(${greyOut(color, greyness).map(Math.round).join(', ')})`);
  return `linear-gradient(${colors.join(', ')})`;
}
