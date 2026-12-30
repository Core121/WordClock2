import { computed, inject, Service } from '@angular/core';
import { findOccasion } from '../models/occasion.model';
import { ClockService } from './clock.service';
import { SettingsService } from './settings.service';

@Service()
export class OccasionService {
  private readonly settingsService = inject(SettingsService);
  private readonly now = inject(ClockService).now;

  /** Today's message, or empty on ordinary days. */
  readonly message = computed(() => {
    const occasion = findOccasion(this.now(), this.settingsService.birthday(), this.settingsService.specialDaysEnabled());
    return occasion ? this.settingsService.language().occasions[occasion] : '';
  });

  /** The clock's text size, limited when a message needs room on a small screen. */
  readonly textSize = computed(() => {
    const size = `${this.settingsService.fontSize()}px`;
    return this.message() ? `min(${size}, 11.5vh)` : size;
  });
}
