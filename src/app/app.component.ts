import { ApplicationRef, Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { BackgroundComponent } from './background/background.component';
import { FuzzyTimeComponent } from './fuzzy-time/fuzzy-time.component';
import { LetterGridComponent } from './letter-grid/letter-grid.component';
import { OccasionComponent } from './occasion/occasion.component';
import { ClockService } from './services/clock.service';
import { SavedSettingsService } from './services/saved-settings.service';
import { SettingsService } from './services/settings.service';
import { SettingsPanelComponent } from './settings-panel/settings-panel.component';
import { WeatherComponent } from './weather/weather.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
  imports: [BackgroundComponent, FuzzyTimeComponent, LetterGridComponent, OccasionComponent, SettingsPanelComponent, WeatherComponent],
})
export class AppComponent {
  private readonly document = inject(DOCUMENT);
  protected readonly settingsService = inject(SettingsService);

  /** Wallpaper Engine has its own settings panel. It adds its functions to the window before the page loads. */
  protected readonly isWallpaper = signal('wallpaperRegisterAudioListener' in globalThis);

  private readonly applicationRef = inject(ApplicationRef);
  private readonly clockService = inject(ClockService);

  constructor() {
    effect(() => {
      this.document.body.style.backgroundColor = this.settingsService.backgroundColor();
      this.document.documentElement.lang = this.settingsService.languageCode();
    });

    if (!this.isWallpaper()) {
      inject(SavedSettingsService).load();
    }

    // Wallpaper Engine calls this with the initial user properties, then with each one that changes
    globalThis.wallpaperPropertyListener = {
      applyUserProperties: (properties: Record<string, { value?: unknown } | undefined>) => {
        this.isWallpaper.set(true);
        this.settingsService.apply(Object.fromEntries(Object.entries(properties).map(([key, property]) => [key, property?.value])));
      },
      setPaused: isPaused => {
        this.clockService.isPaused.set(isPaused);

        // Updates the page now, as the pause would hold back a later update
        this.applicationRef.tick();
      },
    };
  }
}
