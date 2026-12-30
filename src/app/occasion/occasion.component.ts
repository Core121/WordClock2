import { Component, computed, inject } from '@angular/core';
import { findOccasion } from '../models/occasion.model';
import { ClockService } from '../services/clock.service';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-occasion',
  template: '{{ message() }}',
  styleUrls: ['./occasion.component.scss'],
  host: {
    '[style.color]': 'settingsService.fontColor()',
    '[style.text-align]': 'settingsService.textAlignment()',
    '[style.font-size.px]': 'settingsService.fontSize() * 0.5',
  },
})
export class OccasionComponent {
  protected readonly settingsService = inject(SettingsService);
  private readonly now = inject(ClockService).now;

  protected readonly message = computed(() => {
    const occasion = findOccasion(this.now(), this.settingsService.birthday(), this.settingsService.specialDaysEnabled());
    return occasion ? this.settingsService.language().occasions[occasion] : '';
  });
}
