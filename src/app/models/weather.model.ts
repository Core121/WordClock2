export type Condition = 'sunny' | 'mostly sunny' | 'partly cloudy' | 'cloudy' | 'foggy' | 'drizzly' | 'icy' | 'rainy' | 'snowy' | 'stormy' | 'mixed';

export type Advice = 'icy' | 'snowy' | 'stormy' | 'rainy' | 'freezing' | 'cold' | 'mild' | 'warm' | 'hot';

export interface Weather {
  current: number;
  high: number;
  low: number;
  advice: Advice;
  /** What to expect today. */
  condition: Condition;
  /** What it is like right now. */
  conditionNow: Condition;
  /** File name of an icon in assets/weather, without its extension. */
  icon: string;
}

export interface Place {
  name: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

export interface ForecastResponse {
  current: { temperature_2m: number; weather_code: number };
  daily: { weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
}

/** Describes a WMO weather code. */
export function describeWeatherCode(code: number): Pick<Weather, 'condition' | 'icon'> {
  switch (code) {
    case 0:
      return { condition: 'sunny', icon: 'clear-day' };
    case 1:
      return { condition: 'mostly sunny', icon: 'mostly-clear-day' };
    case 2:
      return { condition: 'partly cloudy', icon: 'partly-cloudy-day' };
    case 3:
      return { condition: 'cloudy', icon: 'cloudy' };
    case 45:
    case 48:
      return { condition: 'foggy', icon: 'fog' };
    case 51:
    case 53:
    case 55:
      return { condition: 'drizzly', icon: 'drizzle' };
    case 56:
    case 57:
    case 66:
    case 67:
      return { condition: 'icy', icon: 'sleet' };
    case 61:
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return { condition: 'rainy', icon: 'rain' };
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return { condition: 'snowy', icon: 'snow' };
    case 95:
    case 96:
    case 97:
    case 99:
      return { condition: 'stormy', icon: 'thunderstorms-rain' };
    default:
      return { condition: 'mixed', icon: 'thermometer' };
  }
}

/** Picks what matters most to someone going out, from today's conditions and the current temperature. */
export function chooseAdvice(condition: Condition, celsius: number): Advice {
  switch (condition) {
    case 'icy':
    case 'snowy':
    case 'stormy':
    case 'rainy':
      return condition;
    case 'drizzly':
      return 'rainy';
  }
  if (celsius <= 0) {
    return 'freezing';
  } else if (celsius <= 12) {
    return 'cold';
  } else if (celsius <= 19) {
    return 'mild';
  }
  return celsius < 29 ? 'warm' : 'hot';
}
