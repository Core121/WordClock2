import { computed, Service, signal, WritableSignal } from '@angular/core';
import { LanguageCode, LANGUAGES } from '../languages';

export type ClockStyle = 'words' | 'grid';
export type ClockPosition = 'top' | 'middle' | 'bottom';
export type TextChange = 'fade' | 'type' | 'instant';
export type Background = 'color' | 'sky' | 'weather';
export type WeatherDisplay = 'off' | 'text' | 'icon' | 'advice';
export type WeatherPosition = 'top' | 'bottom';
export type TemperatureUnit = 'fahrenheit' | 'celsius';

/** Percent of the screen height between the clock, or the weather, and its edge of the screen. */
export const DEFAULT_CLOCK_MARGIN = 18;
export const DEFAULT_WEATHER_MARGIN = 3;

interface PropertyBase<T> {
  /** The Wallpaper Engine property name, also used in the page address. */
  key: string;
  label: string;
  value: WritableSignal<T>;
  /** Whether the setting has any effect right now. */
  isShown?: () => boolean;
}

export type Property =
  | (PropertyBase<string> & { type: 'color' })
  | (PropertyBase<number> & { type: 'slider'; min: number; max: number })
  | (PropertyBase<boolean> & { type: 'bool' })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  | (PropertyBase<any> & { type: 'combo'; options: { label: string; value: string }[] })
  | (PropertyBase<string> & { type: 'textinput'; placeholder: string; isPrivate?: boolean })
  /** A picture on the computer, which only Wallpaper Engine can offer. */
  | (PropertyBase<string> & { type: 'file' });

@Service()
export class SettingsService {
  readonly backgroundColor = signal('#000000');
  readonly fontColor = signal('#ffffff');
  readonly fontSize = signal(96);
  readonly textAlignment = signal('left');
  readonly timePeriodEnabled = signal(false);
  readonly weekDayEnabled = signal(false);
  readonly languageCode = signal<LanguageCode>('en');
  readonly clockStyle = signal<ClockStyle>('words');
  readonly clockPosition = signal<ClockPosition>('top');
  readonly clockMargin = signal(DEFAULT_CLOCK_MARGIN);
  readonly textChange = signal<TextChange>('fade');
  /** An encoded path, such as C%3A/Pictures/sun.jpg. */
  readonly backgroundImage = signal('');
  readonly background = signal<Background>('color');
  readonly specialDaysEnabled = signal(false);
  readonly birthday = signal('');
  readonly weatherDisplay = signal<WeatherDisplay>('off');
  readonly weatherPosition = signal<WeatherPosition>('bottom');
  /** Keeps the weather clear of the taskbar, for one. */
  readonly weatherMargin = signal(DEFAULT_WEATHER_MARGIN);
  readonly weatherLocation = signal('');
  readonly temperatureUnit = signal<TemperatureUnit>('fahrenheit');

  readonly language = computed(() => LANGUAGES[this.languageCode()]);

  /** Whether the weather is loaded, to show it or for a background. Its place and credit then show. */
  readonly usesWeather = computed(() => this.weatherDisplay() !== 'off' || this.background() !== 'color');

  /** Every setting, in the order that they are listed. Keep src/wallpaper/project.json in step. */
  readonly properties: Property[] = [
    {
      key: 'clockstyle',
      label: 'Clock style',
      type: 'combo',
      value: this.clockStyle,
      options: [
        { label: 'Words', value: 'words' },
        { label: 'Letter grid', value: 'grid' },
      ],
    },
    {
      key: 'language',
      label: 'Language',
      type: 'combo',
      value: this.languageCode,
      options: [
        { label: 'English', value: 'en' },
        { label: 'Español', value: 'es' },
        { label: 'Deutsch', value: 'de' },
        { label: 'Français', value: 'fr' },
      ],
    },
    { key: 'fontcolor', label: 'Text color', type: 'color', value: this.fontColor },
    { key: 'fontsize', label: 'Text size', type: 'slider', value: this.fontSize, min: 20, max: 300 },
    {
      key: 'textalignment',
      label: 'Alignment',
      type: 'combo',
      value: this.textAlignment,
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Center', value: 'center' },
        { label: 'Right', value: 'right' },
      ],
    },
    {
      key: 'clockposition',
      label: 'Clock position',
      type: 'combo',
      value: this.clockPosition,
      options: [
        { label: 'Top', value: 'top' },
        { label: 'Middle', value: 'middle' },
        { label: 'Bottom', value: 'bottom' },
      ],
    },
    {
      key: 'clockmargin',
      label: 'Clock distance from edge',
      type: 'slider',
      value: this.clockMargin,
      min: 0,
      max: 40,
      isShown: () => this.clockPosition() !== 'middle',
    },
    {
      key: 'textchange',
      label: 'Text change',
      type: 'combo',
      value: this.textChange,
      options: [
        { label: 'Fade', value: 'fade' },
        { label: 'Type', value: 'type' },
        { label: 'Instant', value: 'instant' },
      ],
      isShown: () => this.clockStyle() === 'words',
    },
    { key: 'timeperiod', label: 'Time of day', type: 'bool', value: this.timePeriodEnabled, isShown: () => this.clockStyle() === 'words' },
    { key: 'weekday', label: 'Weekday', type: 'bool', value: this.weekDayEnabled, isShown: () => this.clockStyle() === 'words' },
    { key: 'specialdays', label: 'Holiday messages', type: 'bool', value: this.specialDaysEnabled },
    { key: 'birthday', label: 'Birthday (M-D)', type: 'textinput', value: this.birthday, placeholder: '5-14', isPrivate: true },
    {
      key: 'background',
      label: 'Background',
      type: 'combo',
      value: this.background,
      options: [
        { label: 'Solid color', value: 'color' },
        { label: 'Sky', value: 'sky' },
        { label: 'Live weather', value: 'weather' },
      ],
    },
    {
      key: 'backgroundcolor',
      label: 'Background color',
      type: 'color',
      value: this.backgroundColor,
      isShown: () => this.background() === 'color',
    },
    { key: 'backgroundimage', label: 'Background image', type: 'file', value: this.backgroundImage, isShown: () => this.background() === 'color' },
    {
      key: 'weather',
      label: 'Weather',
      type: 'combo',
      value: this.weatherDisplay,
      options: [
        { label: 'Off', value: 'off' },
        { label: 'Text', value: 'text' },
        { label: 'Icon', value: 'icon' },
        { label: 'Friendly advice', value: 'advice' },
      ],
    },
    {
      key: 'weatherlocation',
      label: 'Location',
      type: 'textinput',
      value: this.weatherLocation,
      placeholder: 'Denver, CO',
      isShown: () => this.usesWeather(),
    },
    {
      key: 'weatherposition',
      label: 'Weather position',
      type: 'combo',
      value: this.weatherPosition,
      options: [
        { label: 'Bottom', value: 'bottom' },
        { label: 'Top', value: 'top' },
      ],
      isShown: () => this.usesWeather(),
    },
    {
      key: 'weathermargin',
      label: 'Weather distance from edge',
      type: 'slider',
      value: this.weatherMargin,
      min: 0,
      max: 30,
      isShown: () => this.usesWeather(),
    },
    {
      key: 'temperatureunit',
      label: 'Temperature unit',
      type: 'combo',
      value: this.temperatureUnit,
      options: [
        { label: 'Fahrenheit', value: 'fahrenheit' },
        { label: 'Celsius', value: 'celsius' },
      ],
      isShown: () => this.weatherDisplay() === 'text' || this.weatherDisplay() === 'icon',
    },
  ];

  readonly #defaults = new Map(this.properties.map(({ key, value }) => [key, value()]));

  /** Applies the settings it recognizes, by key, and leaves the rest as they are. */
  apply(values: Record<string, unknown>): void {
    for (const property of this.properties) {
      const value = values[property.key];
      if (value !== undefined && value !== null) {
        this.applyValue(property, value);
      }
    }
  }

  reset(): void {
    this.apply(Object.fromEntries(this.#defaults));
  }

  /** The settings that differ from the defaults, by key. */
  changes(): Record<string, string | number | boolean> {
    return Object.fromEntries(
      this.properties.filter(({ key, value }) => value() !== this.#defaults.get(key)).map(({ key, value }) => [key, value()])
    );
  }

  private applyValue(property: Property, value: unknown): void {
    switch (property.type) {
      case 'color':
        property.value.set(toHexColor(String(value)) ?? property.value());
        break;
      case 'slider': {
        const number = Number(value);
        property.value.set(Number.isFinite(number) ? Math.min(Math.max(number, property.min), property.max) : property.value());
        break;
      }
      case 'bool':
        property.value.set(value === true || value === 'true');
        break;
      case 'combo':
        property.value.set(property.options.some(option => option.value === value) ? value : this.#defaults.get(property.key));
        break;
      case 'textinput':
      case 'file':
        property.value.set(String(value));
        break;
    }
  }
}

/** Reads a hex color, with or without the #, or a Wallpaper Engine color, such as "1 0.5 0". */
function toHexColor(value: string): string | undefined {
  if (/^#?[\da-f]{6}$/i.test(value)) {
    return `#${value.replace('#', '').toLowerCase()}`;
  }
  const channels = value.trim().split(/\s+/).map(Number);
  if (channels.length !== 3 || !channels.every(channel => channel >= 0 && channel <= 1)) {
    return undefined;
  }
  return `#${channels
    .map(channel =>
      Math.ceil(channel * 255)
        .toString(16)
        .padStart(2, '0')
    )
    .join('')}`;
}
