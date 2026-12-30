import { Service, signal } from '@angular/core';

export type WeatherDisplay = 'off' | 'text' | 'icon';
export type WeatherPosition = 'top' | 'bottom';
export type TemperatureUnit = 'fahrenheit' | 'celsius';

@Service()
export class SettingsService {
  readonly backgroundColor = signal('#000');
  readonly fontColor = signal('#fff');
  readonly fontSize = signal(96);
  readonly textAlignment = signal('left');
  readonly timePeriodEnabled = signal(false);
  readonly weekDayEnabled = signal(false);
  readonly weatherDisplay = signal<WeatherDisplay>('off');
  readonly weatherPosition = signal<WeatherPosition>('bottom');
  readonly weatherLocation = signal('');
  readonly temperatureUnit = signal<TemperatureUnit>('fahrenheit');
}
