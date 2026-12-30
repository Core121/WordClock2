import { computed, DestroyRef, inject, resource, Service } from '@angular/core';
import { describeWeatherCode, Weather } from '../models/weather.model';
import { SettingsService, TemperatureUnit } from './settings.service';

const MINUTE = 60_000;
const REFRESH_MINUTES = 30;
const REQUEST_TIMEOUT = 15_000;

interface Coordinates {
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: Coordinates[];
}

interface ForecastResponse {
  current: { temperature_2m: number };
  daily: { weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
}

@Service()
export class WeatherService {
  private readonly settingsService = inject(SettingsService);

  private readonly location = computed(() =>
    this.settingsService.weatherDisplay() === 'off' ? undefined : this.settingsService.weatherLocation().trim() || undefined
  );

  private readonly coordinates = resource({
    params: () => this.location(),
    loader: ({ params, abortSignal }) => this.findCoordinates(params, abortSignal),
  });

  private readonly forecast = resource({
    params: () => {
      const coordinates = this.coordinates.hasValue() ? this.coordinates.value() : undefined;
      return coordinates && { coordinates, unit: this.settingsService.temperatureUnit() };
    },
    loader: ({ params, abortSignal }) => this.getForecast(params.coordinates, params.unit, abortSignal),
  });

  /** Today's weather, or undefined while it is off, loading or unavailable. */
  readonly weather = computed(() => (this.forecast.hasValue() ? this.forecast.value() : undefined));

  constructor() {
    let minutes = 0;
    const timer = setInterval(() => {
      minutes++;
      if (this.coordinates.status() === 'error') {
        this.coordinates.reload();
      } else if (this.forecast.status() === 'error' || minutes % REFRESH_MINUTES === 0) {
        this.forecast.reload();
      }
    }, MINUTE);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  private async findCoordinates(name: string, abortSignal: AbortSignal): Promise<Coordinates | undefined> {
    const query = new URLSearchParams({ name, count: '1' });
    const { results } = await this.getJson<GeocodingResponse>(`https://geocoding-api.open-meteo.com/v1/search?${query}`, abortSignal);
    return results?.[0];
  }

  private async getForecast({ latitude, longitude }: Coordinates, unit: TemperatureUnit, abortSignal: AbortSignal): Promise<Weather> {
    const query = new URLSearchParams({
      latitude: `${latitude}`,
      longitude: `${longitude}`,
      current: 'temperature_2m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      temperature_unit: unit,
      timezone: 'auto',
      forecast_days: '1',
    });
    const { current, daily } = await this.getJson<ForecastResponse>(`https://api.open-meteo.com/v1/forecast?${query}`, abortSignal);
    return {
      current: Math.round(current.temperature_2m),
      high: Math.round(daily.temperature_2m_max[0]),
      low: Math.round(daily.temperature_2m_min[0]),
      ...describeWeatherCode(daily.weather_code[0]),
    };
  }

  private async getJson<T>(url: string, abortSignal: AbortSignal): Promise<T> {
    const response = await fetch(url, { signal: AbortSignal.any([abortSignal, AbortSignal.timeout(REQUEST_TIMEOUT)]) });
    if (!response.ok) {
      throw new Error(`Weather request failed with status ${response.status}`);
    }
    return response.json();
  }
}
