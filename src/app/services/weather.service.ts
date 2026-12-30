import { computed, DestroyRef, inject, resource, Service } from '@angular/core';
import { chooseAdvice, describeWeatherCode, Weather } from '../models/weather.model';
import { SettingsService, TemperatureUnit } from './settings.service';

const MINUTE = 60_000;
const REFRESH_INTERVAL = 30 * MINUTE;
const REQUEST_TIMEOUT = 15_000;

interface Place {
  name: string;
  admin1?: string;
  latitude: number;
  longitude: number;
}

interface GeocodingResponse {
  results?: Place[];
}

interface ForecastResponse {
  current: { temperature_2m: number; weather_code: number };
  daily: { weather_code: number[]; temperature_2m_max: number[]; temperature_2m_min: number[] };
}

@Service()
export class WeatherService {
  private readonly settingsService = inject(SettingsService);

  private readonly isNeeded = computed(() => this.settingsService.weatherDisplay() !== 'off' || this.settingsService.background() !== 'color');

  private readonly location = computed(() => (this.isNeeded() ? this.settingsService.weatherLocation().trim() || undefined : undefined));

  private readonly placeResource = resource({
    params: () => this.location(),
    loader: ({ params, abortSignal }) => this.findPlace(params, abortSignal),
  });

  private readonly forecast = resource({
    params: () => {
      const place = this.place();
      return place && { place, unit: this.settingsService.temperatureUnit() };
    },
    loader: ({ params, abortSignal }) => this.getForecast(params.place, params.unit, abortSignal),
  });

  /** Today's weather, or undefined while it is off, loading or unavailable. */
  readonly weather = computed(() => (this.forecast.hasValue() ? this.forecast.value() : undefined));

  /** The place that matches the location, once it is found. */
  readonly place = computed(() => (this.placeResource.hasValue() ? this.placeResource.value() : undefined));

  /** The place's name, such as "Denver, Colorado". */
  readonly placeName = computed(() => {
    const place = this.place();
    return place && [place.name, place.admin1].filter(Boolean).join(', ');
  });

  /** The location entered, if no place matches it. */
  readonly unknownLocation = computed(() =>
    this.placeResource.status() === 'resolved' && !this.placeResource.value() ? this.location() : undefined
  );

  #forecastTime = new Date();

  constructor() {
    const timer = setInterval(() => {
      if (this.placeResource.status() === 'error') {
        this.placeResource.reload();
      } else if (this.forecast.status() === 'error' || this.isForecastOld()) {
        this.forecast.reload();
      }
    }, MINUTE);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  /** Compares clock times, since timers stop while the computer sleeps. */
  private isForecastOld(): boolean {
    const now = new Date();
    return now.getTime() - this.#forecastTime.getTime() >= REFRESH_INTERVAL || now.toDateString() !== this.#forecastTime.toDateString();
  }

  /** Spells out the common regions that the search doesn't recognize. */
  private async findPlace(location: string, abortSignal: AbortSignal): Promise<Place | undefined> {
    const name = location.replace(/, *(UK|DC|D\.C\.)$/i, (_, region: string) => (region.toUpperCase() === 'UK' ? ', GB' : ', District of Columbia'));
    const query = new URLSearchParams({ name, count: '1' });
    const { results } = await this.getJson<GeocodingResponse>(`https://geocoding-api.open-meteo.com/v1/search?${query}`, abortSignal);
    return results?.[0];
  }

  private async getForecast({ latitude, longitude }: Place, unit: TemperatureUnit, abortSignal: AbortSignal): Promise<Weather> {
    const query = new URLSearchParams({
      latitude: `${latitude}`,
      longitude: `${longitude}`,
      current: 'temperature_2m,weather_code',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min',
      temperature_unit: unit,
      timezone: 'auto',
      forecast_days: '1',
    });
    const { current, daily } = await this.getJson<ForecastResponse>(`https://api.open-meteo.com/v1/forecast?${query}`, abortSignal);
    this.#forecastTime = new Date();
    const celsius = unit === 'celsius' ? current.temperature_2m : ((current.temperature_2m - 32) * 5) / 9;
    return {
      advice: chooseAdvice(describeWeatherCode(daily.weather_code[0]).condition, celsius),
      current: Math.round(current.temperature_2m),
      high: Math.round(daily.temperature_2m_max[0]),
      low: Math.round(daily.temperature_2m_min[0]),
      ...describeWeatherCode(daily.weather_code[0]),
      conditionNow: describeWeatherCode(current.weather_code).condition,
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
