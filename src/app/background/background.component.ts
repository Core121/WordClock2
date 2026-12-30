import { Component, computed, inject } from '@angular/core';
import { defaultSun, skyGradient, Sun } from '../models/sky.model';
import { Condition } from '../models/weather.model';
import { ClockService } from '../services/clock.service';
import { SettingsService } from '../services/settings.service';
import { WeatherService } from '../services/weather.service';

type Effect = 'stars' | 'clouds' | 'fog' | 'drizzle' | 'rain' | 'snow' | 'lightning';

const EFFECTS: Partial<Record<Condition, Effect[]>> = {
  'mostly sunny': ['clouds'],
  'partly cloudy': ['clouds'],
  cloudy: ['clouds'],
  foggy: ['fog'],
  drizzly: ['clouds', 'drizzle'],
  icy: ['clouds', 'drizzle', 'snow'],
  rainy: ['clouds', 'rain'],
  snowy: ['clouds', 'snow'],
  stormy: ['clouds', 'rain', 'lightning'],
};

const CLEAR: Condition[] = ['sunny', 'mostly sunny', 'partly cloudy'];

/** Always day or always night, for days when the sun doesn't set or doesn't rise. */
const ALWAYS_DAY: Sun = { sunrise: 0, sunset: Number.MAX_SAFE_INTEGER };
const ALWAYS_NIGHT: Sun = { sunrise: Number.MAX_SAFE_INTEGER, sunset: Number.MAX_SAFE_INTEGER };

@Component({
  selector: 'app-background',
  templateUrl: './background.component.html',
  styleUrls: ['./background.component.scss'],
})
export class BackgroundComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly weather = inject(WeatherService).weather;
  private readonly now = inject(ClockService).now;

  private readonly sun = computed<Sun>(() => {
    const weather = this.weather();
    if (!weather) {
      return defaultSun(this.now());
    }
    if (weather.sunset <= weather.sunrise) {
      return weather.isDay ? ALWAYS_DAY : ALWAYS_NIGHT;
    }
    return weather;
  });

  /** The weather to draw, if live weather is on and has loaded. */
  private readonly condition = computed(() => (this.settingsService.background() === 'weather' ? this.weather()?.conditionNow : undefined));

  protected readonly gradient = computed(() =>
    this.settingsService.background() === 'color' ? undefined : skyGradient(this.now().getTime(), this.sun(), this.condition())
  );

  protected readonly effects = computed<Effect[]>(() => {
    if (!this.gradient()) {
      return [];
    }
    const condition = this.condition();
    const { sunrise, sunset } = this.sun();
    const time = this.now().getTime();
    const hasStars = (time < sunrise || time > sunset) && (!condition || CLEAR.includes(condition));
    return [...(hasStars ? (['stars'] as const) : []), ...((condition && EFFECTS[condition]) ?? [])];
  });
}
