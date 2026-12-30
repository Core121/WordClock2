import { ApplicationConfig, isDevMode, provideZonelessChangeDetection } from '@angular/core';
import { provideServiceWorker } from '@angular/service-worker';
import { SettingsService } from './services/settings.service';

export const appConfig: ApplicationConfig = {
  providers: [
    SettingsService,
    provideZonelessChangeDetection(),
    // Lets the hosted site be installed and work offline. Not available to a wallpaper, which loads from a file.
    provideServiceWorker('ngsw-worker.js', { enabled: !isDevMode() && location.protocol.startsWith('http') }),
  ],
};
