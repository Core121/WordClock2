import { Condition } from './weather.model';

const DAY_LENGTH = 86_400_000;
/** Noon on January 1, 2000, in days since 1970. */
const J2000 = 10_957.5;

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

export interface Coordinates {
  latitude: number;
  longitude: number;
}

export interface Sun {
  /** Degrees above the horizon, or below zero when it is down. */
  height: number;
  isRising: boolean;
}

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180);
const toDegrees = (radians: number) => (radians * 180) / Math.PI;

/** Finds the sun to within a fraction of a degree, with the U.S. Naval Observatory's approximation. */
export function sunAt(time: Date, { latitude, longitude }: Coordinates): Sun {
  const days = time.getTime() / DAY_LENGTH - J2000;
  const anomaly = 357.529 + 0.98560028 * days;
  const orbit = 280.459 + 0.98564736 * days + 1.915 * sin(anomaly) + 0.02 * sin(2 * anomaly);
  const tilt = 23.439;
  const declination = toDegrees(Math.asin(sin(tilt) * sin(orbit)));
  const rightAscension = toDegrees(Math.atan2(cos(tilt) * sin(orbit), cos(orbit)));
  const siderealTime = (18.697374558 + 24.06570982441908 * days) * 15;
  const hourAngle = siderealTime + longitude - rightAscension;
  const height = sin(latitude) * sin(declination) + cos(latitude) * cos(declination) * cos(hourAngle);
  return { height: toDegrees(Math.asin(height)), isRising: sin(hourAngle) < 0 };
}

/** A place on the equator in the computer's time zone, where the sun is up from about 6 AM to 6 PM. */
export function placeFromTimeZone(time: Date): Coordinates {
  return { latitude: 0, longitude: -time.getTimezoneOffset() / 4 };
}

const blend = (from: Rgb, to: Rgb, amount: number) => from.map((channel, i) => channel + (to[i] - channel) * amount) as Rgb;

function greyOut(color: Rgb, amount: number): Rgb {
  const grey = (color[0] * 0.3 + color[1] * 0.59 + color[2] * 0.11) * 0.85;
  return blend(color, [grey, grey * 1.05, grey * 1.15], amount);
}

function skyFor({ height, isRising }: Sun): Sky {
  const steps: [number, Sky][] = [
    [-10, NIGHT],
    [-1, isRising ? DAWN : DUSK],
    [12, DAY],
  ];
  const next = steps.findIndex(([start]) => height < start);
  if (next === 0) {
    return NIGHT;
  } else if (next === -1) {
    return DAY;
  }
  const [start, from] = steps[next - 1];
  const [end, to] = steps[next];
  return from.map((color, i) => blend(color, to[i], (height - start) / (end - start))) as Sky;
}

/** A CSS gradient of the sky, greyed by the weather if there is any. */
export function skyGradient(sun: Sun, condition?: Condition): string {
  const greyness = (condition && GREYNESS[condition]) ?? 0;
  const colors = skyFor(sun).map(color => `rgb(${greyOut(color, greyness).map(Math.round).join(', ')})`);
  return `linear-gradient(${colors.join(', ')})`;
}
