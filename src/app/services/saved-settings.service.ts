import { DOCUMENT, inject, Service } from '@angular/core';
import { SettingsService } from './settings.service';

const STORAGE_KEY = 'wordclock2.settings';

/** Keeps a browser visitor's settings, and shares them through the page address. */
@Service()
export class SavedSettingsService {
  private readonly document = inject(DOCUMENT);
  private readonly settingsService = inject(SettingsService);

  /** Uses the settings in the page address, such as ?weather=icon&weatherlocation=Denver, or else the saved ones. */
  load(): void {
    const query = new URLSearchParams(this.document.location.search);
    const isShared = this.settingsService.properties.some(({ key }) => query.has(key));
    this.settingsService.apply(isShared ? Object.fromEntries(query) : this.read());
  }

  save(): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settingsService.changes()));
    } catch {
      return; // Storage is full or blocked, so the settings last until the page closes
    }

    // The saved settings now apply, so the ones in the address no longer do
    const { pathname, search } = this.document.location;
    if (search) {
      this.document.defaultView?.history.replaceState(null, '', pathname);
    }
  }

  /** A link that opens the clock with these settings, leaving out private ones. */
  shareLink(): string {
    const link = new URL(this.document.location.pathname, this.document.location.origin);
    const changes = this.settingsService.changes();
    for (const property of this.settingsService.properties) {
      const isPrivate = property.type === 'textinput' && property.isPrivate;
      if (property.key in changes && !isPrivate) {
        link.searchParams.set(property.key, String(changes[property.key]).replace('#', ''));
      }
    }
    return link.href;
  }

  private read(): Record<string, unknown> {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
    } catch {
      return {};
    }
  }
}
