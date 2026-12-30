import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { OccasionService } from '../services/occasion.service';
import { SettingsService } from '../services/settings.service';

@Component({
  selector: 'app-fuzzy-time',
  templateUrl: './fuzzy-time.component.html',
  styleUrls: ['./fuzzy-time.component.scss'],
})
export class FuzzyTimeComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly occasionService = inject(OccasionService);

  private readonly time = signal<Date | null>(new Date());
  protected readonly phrase = computed(() => {
    const time = this.time();
    return time && this.settingsService.language().describeTime(time);
  });

  constructor() {
    const timer = setInterval(async () => {
      if (new Date().getMinutes() !== this.time()?.getMinutes()) {
        //  Triggers animate.leave
        this.time.set(null);

        //  Leave a short gap before the new time fades in
        await new Promise(resolve => setTimeout(resolve, 100));

        this.time.set(new Date());
      }
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
