import { Component, computed, inject } from '@angular/core';
import { placeFromTimeZone, skyGradient, sunAt } from '../models/sky.model';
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

/** The sun's height below which stars come out, in degrees. */
const STARS_HEIGHT = -5;

@Component({
  selector: 'app-background',
  templateUrl: './background.component.html',
  styleUrls: ['./background.component.scss'],
})
export class BackgroundComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly weatherService = inject(WeatherService);
  private readonly now = inject(ClockService).now;

  private readonly sun = computed(() => sunAt(this.now(), this.weatherService.place() ?? placeFromTimeZone(this.now())));

  /** The weather to draw, if live weather is on and has loaded. */
  private readonly condition = computed(() =>
    this.settingsService.background() === 'weather' ? this.weatherService.weather()?.conditionNow : undefined
  );

  protected readonly gradient = computed(() =>
    this.settingsService.background() === 'color' ? undefined : skyGradient(this.sun(), this.condition())
  );

  protected readonly image = computed(() => {
    const path = this.settingsService.backgroundImage();
    return path && `url("file:///${path.replaceAll('"', '%22')}")`;
  });

  protected readonly effects = computed<Effect[]>(() => {
    if (!this.gradient()) {
      return [];
    }
    const condition = this.condition();
    const hasStars = this.sun().height < STARS_HEIGHT && (!condition || CLEAR.includes(condition));
    return [...(hasStars ? (['stars'] as const) : []), ...((condition && EFFECTS[condition]) ?? [])];
  });
}
