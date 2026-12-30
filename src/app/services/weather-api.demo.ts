import { ForecastResponse, Place } from '../models/weather.model';
import { TemperatureUnit } from './settings.service';

// Replaces weather-api.ts in the demo, which shows the same weather for every location without any requests.

export const isSampleWeather = true as boolean;

export const findPlace: (location: string, abortSignal: AbortSignal) => Promise<Place | undefined> = async () => ({
  name: 'Denver',
  admin1: 'Colorado',
  latitude: 39.74,
  longitude: -104.98,
});

export const getForecast: (place: Place, unit: TemperatureUnit, abortSignal: AbortSignal) => Promise<ForecastResponse> = async (_place, unit) => ({
  current: { temperature_2m: toUnit(18, unit), weather_code: 2 },
  daily: { weather_code: [2], temperature_2m_max: [toUnit(22, unit)], temperature_2m_min: [toUnit(9, unit)] },
});

function toUnit(celsius: number, unit: TemperatureUnit): number {
  return unit === 'celsius' ? celsius : (celsius * 9) / 5 + 32;
}
