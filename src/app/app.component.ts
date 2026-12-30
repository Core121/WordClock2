import { Component, DOCUMENT, effect, inject } from '@angular/core';
import { SettingsService } from './services/settings.service';
import { FuzzyTimeComponent } from './fuzzy-time/fuzzy-time.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [FuzzyTimeComponent],
})
export class AppComponent {
  private readonly document = inject(DOCUMENT);
  private readonly settingsService = inject(SettingsService);

  constructor() {
    effect(() => {
      this.document.body.style.backgroundColor = this.settingsService.backgroundColor();
    });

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
      },
    };
  }

  /** Converts a Wallpaper Engine color, such as "1 0.5 0", to a CSS color. */
  private toCssColor(value: string): string {
    const channels = value.split(' ').map(channel => Math.ceil(Number(channel) * 255));
    return `rgb(${channels.join(',')})`;
  }
}
