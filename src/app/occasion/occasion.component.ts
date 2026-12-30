import { Component, inject } from '@angular/core';
import { OccasionService } from '../services/occasion.service';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-occasion',
  template: '{{ occasionService.message() }}',
  styleUrls: ['./occasion.component.scss'],
  host: {
    '[style.color]': 'settingsService.fontColor()',
    '[style.text-align]': 'settingsService.textAlignment()',
    '[style.--size]': 'occasionService.textSize()',
  },
})
export class OccasionComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly occasionService = inject(OccasionService);
}
