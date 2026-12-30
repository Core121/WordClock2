import { computed, DestroyRef, inject, resource, Service } from '@angular/core';
import { chooseAdvice, describeWeatherCode, Place, Weather } from '../models/weather.model';
import { SettingsService, TemperatureUnit } from './settings.service';
import { findPlace, getForecast, isSampleWeather } from './weather-api';

const MINUTE = 60_000;
const REFRESH_INTERVAL = 30 * MINUTE;

@Service()
export class WeatherService {
  private readonly settingsService = inject(SettingsService);

  private readonly isNeeded = computed(() => this.settingsService.weatherDisplay() !== 'off' || this.settingsService.background() !== 'color');

  private readonly location = computed(() => (this.isNeeded() ? this.settingsService.weatherLocation().trim() || undefined : undefined));

  private readonly placeResource = resource({
    params: () => this.location(),
    loader: ({ params, abortSignal }) => findPlace(params, abortSignal),
  });

  private readonly forecast = resource({
    params: () => {
      const place = this.place();
      return place && { place, unit: this.settingsService.temperatureUnit() };
    },
    loader: ({ params, abortSignal }) => this.getWeather(params.place, params.unit, abortSignal),
  });

  readonly isSample = isSampleWeather;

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

  private async getWeather(place: Place, unit: TemperatureUnit, abortSignal: AbortSignal): Promise<Weather> {
    const { current, daily } = await getForecast(place, unit, abortSignal);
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
}
