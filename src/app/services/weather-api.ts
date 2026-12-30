import { ForecastResponse, Place } from '../models/weather.model';
import { TemperatureUnit } from './settings.service';

const REQUEST_TIMEOUT = 15_000;

interface GeocodingResponse {
  results?: Place[];
}

/** Whether the weather is made up, as in the demo. */
export const isSampleWeather = false as boolean;

/** Spells out the common regions that the search doesn't recognize. */
export async function findPlace(location: string, abortSignal: AbortSignal): Promise<Place | undefined> {
  const name = location.replace(/, *(UK|DC|D\.C\.)$/i, (_, region: string) => (region.toUpperCase() === 'UK' ? ', GB' : ', District of Columbia'));
  const query = new URLSearchParams({ name, count: '1' });
  const { results } = await getJson<GeocodingResponse>(`https://geocoding-api.open-meteo.com/v1/search?${query}`, abortSignal);
  return results?.[0];
}

export function getForecast({ latitude, longitude }: Place, unit: TemperatureUnit, abortSignal: AbortSignal): Promise<ForecastResponse> {
  const query = new URLSearchParams({
    latitude: `${latitude}`,
    longitude: `${longitude}`,
    current: 'temperature_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
    temperature_unit: unit,
    timezone: 'auto',
    forecast_days: '1',
  });
  return getJson(`https://api.open-meteo.com/v1/forecast?${query}`, abortSignal);
}

async function getJson<T>(url: string, abortSignal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.any([abortSignal, AbortSignal.timeout(REQUEST_TIMEOUT)]) });
  if (!response.ok) {
    throw new Error(`Weather request failed with status ${response.status}`);
  }
  return response.json();
}
