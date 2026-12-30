import { Component, DOCUMENT, effect, inject } from '@angular/core';
import { SettingsService } from './services/settings.service';
import { FuzzyTimeComponent } from './fuzzy-time/fuzzy-time.component';
import { WeatherComponent } from './weather/weather.component';

/** Settings that can also come from the page address, such as ?weather=icon&weatherlocation=Denver */
const URL_PROPERTIES = ['weather', 'weatherposition', 'weatherlocation', 'temperatureunit'];

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [FuzzyTimeComponent, WeatherComponent],
})
export class AppComponent {
  private readonly document = inject(DOCUMENT);
  private readonly settingsService = inject(SettingsService);

  constructor() {
    effect(() => {
      this.document.body.style.backgroundColor = this.settingsService.backgroundColor();
    });

    this.applyUrlSettings();

    // Wallpaper Engine calls this with the initial user properties, then with each one that changes
    globalThis.wallpaperPropertyListener = {
      applyUserProperties: properties => {
        if (properties.fontcolor) {
          this.settingsService.fontColor.set(this.toCssColor(properties.fontcolor.value));
        }

        if (properties.textalignment) {
          this.settingsService.textAlignment.set(properties.textalignment.value);
        }

        if (properties.backgroundcolor) {
          this.settingsService.backgroundColor.set(this.toCssColor(properties.backgroundcolor.value));
        }

        if (properties.timeperiod) {
          this.settingsService.timePeriodEnabled.set(properties.timeperiod.value);
        }

        if (properties.fontsize) {
          this.settingsService.fontSize.set(Number(properties.fontsize.value ?? 96));
        }

        if (properties.weekday) {
          this.settingsService.weekDayEnabled.set(properties.weekday.value);
        }

        this.applyWeatherProperties(properties);
      },
    };
  }

  private applyUrlSettings(): void {
    const query = new URLSearchParams(this.document.location.search);
    const entries = URL_PROPERTIES.filter(name => query.has(name)).map(name => [name, { value: query.get(name) }]);
    this.applyWeatherProperties(Object.fromEntries(entries));
  }

  private applyWeatherProperties(properties: Record<string, { value: string } | undefined>): void {
    const { weather, weatherposition, weatherlocation, temperatureunit } = properties;

    if (weather) {
      this.settingsService.weatherDisplay.set(weather.value === 'text' || weather.value === 'icon' ? weather.value : 'off');
    }

    if (weatherposition) {
      this.settingsService.weatherPosition.set(weatherposition.value === 'top' ? 'top' : 'bottom');
    }

    if (weatherlocation) {
      this.settingsService.weatherLocation.set(weatherlocation.value);
    }

    if (temperatureunit) {
      this.settingsService.temperatureUnit.set(temperatureunit.value === 'celsius' ? 'celsius' : 'fahrenheit');
    }
  }

  /** Converts a Wallpaper Engine color, such as "1 0.5 0", to a CSS color. */
  private toCssColor(value: string): string {
    const channels = value.split(' ').map(channel => Math.ceil(Number(channel) * 255));
    return `rgb(${channels.join(',')})`;
  }
}
