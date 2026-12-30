import { DOCUMENT, inject, Service } from '@angular/core';
import { SettingsService } from './settings.service';

const STORAGE_KEY = 'wordclock2.settings';

/** Keeps a browser visitor's settings, and shares them through the page address. */
@Service()
export class SavedSettingsService {
  private readonly document = inject(DOCUMENT);
  private readonly settingsService = inject(SettingsService);

  /** Whether the settings came from the page address. The visitor's own saved ones are then left alone. */
  #isShared = false;

  /** Uses the settings in the page address, such as ?weather=icon&weatherlocation=Denver, or else the saved ones. */
  load(): void {
    const query = new URLSearchParams(this.document.location.search);
    const saved = this.read();
    this.#isShared = this.settingsService.properties.some(({ key }) => query.has(key));
    query.delete('backgroundimage'); // Only Wallpaper Engine can offer a file
    this.settingsService.apply(this.#isShared ? { ...this.pickPrivate(saved), ...Object.fromEntries(query) } : saved);
  }

  /** Keeps a change to one setting, or to all of them. */
  save(key?: string): void {
    const changes = this.settingsService.changes();
    if (!this.#isShared) {
      this.write(changes);
      return;
    }

    // Links can't carry private settings, so those are always saved
    if (key && this.isPrivate(key)) {
      this.write({ ...this.read(), [key]: changes[key] });
    }
    this.document.defaultView?.history.replaceState(null, '', this.shareLink());
  }

  /** A link that opens the clock with these settings, leaving out private ones. */
  shareLink(): string {
    const link = new URL(this.document.location.pathname, this.document.location.origin);
    const changes = this.settingsService.changes();
    for (const property of this.settingsService.properties) {
      if (property.key in changes && !this.isPrivate(property.key)) {
        link.searchParams.set(property.key, String(changes[property.key]).replace('#', ''));
      }
    }
    return link.href;
  }

  private isPrivate(key: string): boolean {
    return this.settingsService.properties.some(property => property.key === key && property.type === 'textinput' && property.isPrivate);
  }

  private pickPrivate(values: Record<string, unknown>): Record<string, unknown> {
    return Object.fromEntries(Object.entries(values).filter(([key]) => this.isPrivate(key)));
  }

  private write(values: Record<string, unknown>): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(values));
    } catch {
      // Storage is full or blocked, so the settings last until the page closes
    }
  }

  private read(): Record<string, unknown> {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') ?? {};
    } catch {
      return {};
    }
  }
}
