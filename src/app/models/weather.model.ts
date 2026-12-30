export interface Weather {
  current: number;
  high: number;
  low: number;
  condition: string;
  icon: string;
}

/** Describes a WMO weather code. */
export function describeWeatherCode(code: number): Pick<Weather, 'condition' | 'icon'> {
  switch (code) {
    case 0:
      return { condition: 'sunny', icon: '☀️' };
    case 1:
      return { condition: 'mostly sunny', icon: '🌤️' };
    case 2:
      return { condition: 'partly cloudy', icon: '⛅' };
    case 3:
      return { condition: 'cloudy', icon: '☁️' };
    case 45:
    case 48:
      return { condition: 'foggy', icon: '🌫️' };
    case 51:
    case 53:
    case 55:
      return { condition: 'drizzly', icon: '🌦️' };
    case 56:
    case 57:
    case 66:
    case 67:
      return { condition: 'icy', icon: '🧊' };
    case 61:
    case 63:
    case 65:
    case 80:
    case 81:
    case 82:
      return { condition: 'rainy', icon: '🌧️' };
    case 71:
    case 73:
    case 75:
    case 77:
    case 85:
    case 86:
      return { condition: 'snowy', icon: '🌨️' };
    case 95:
    case 96:
    case 97:
    case 99:
      return { condition: 'stormy', icon: '⛈️' };
    default:
      return { condition: 'mixed', icon: '🌡️' };
  }
}
