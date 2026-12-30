import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { OccasionService } from '../services/occasion.service';
import { SettingsService } from '../services/settings.service';

/** Milliseconds for each letter. */
const DELETE_DELAY = 25;
const TYPE_DELAY = 60;

const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

@Component({
  selector: 'app-fuzzy-time',
  templateUrl: './fuzzy-time.component.html',
  styleUrls: ['./fuzzy-time.component.scss'],
})
export class FuzzyTimeComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly occasionService = inject(OccasionService);

  private readonly time = signal<Date | null>(new Date());

  /** How many letters are typed so far. */
  readonly #typed = signal(Infinity);

  /** Each line, split into the letters that show and those still to be typed, which keep their space. */
  protected readonly lines = computed(() => {
    let typed = this.#typed();
    return this.text().map(line => {
      const shown = line.slice(0, Math.max(typed, 0));
      typed -= line.length;
      return { shown, hidden: `${line.slice(shown.length)} ` };
    });
  });

  private readonly text = computed(() => {
    const time = this.time();
    if (!time) {
      return [];
    }
    const { lines, period, weekday } = this.settingsService.language().describeTime(time);
    return [
      ...lines,
      ...(period && this.settingsService.timePeriodEnabled() ? [period] : []),
      ...(this.settingsService.weekDayEnabled() ? [weekday] : []),
    ];
  });

  #isDestroyed = false;

  constructor() {
    let isChanging = false;
    const timer = setInterval(async () => {
      if (!isChanging && new Date().getMinutes() !== this.time()?.getMinutes()) {
        isChanging = true;
        await this.showNewTime();
        isChanging = false;
      }
    }, 1000);
    inject(DestroyRef).onDestroy(() => {
      this.#isDestroyed = true;
      clearInterval(timer);
    });
  }

  private async showNewTime(): Promise<void> {
    switch (this.settingsService.textChange()) {
      case 'fade':
        //  Triggers animate.leave
        this.time.set(null);

        //  Leave a short gap before the new time fades in
        await wait(100);
        this.time.set(new Date());
        break;
      case 'type':
        await this.typeNewTime();
        break;
      case 'instant':
        this.time.set(new Date());
        break;
    }
  }

  private async typeNewTime(): Promise<void> {
    for (let typed = this.countLetters(); typed >= 0 && this.isTyping(); typed--) {
      this.#typed.set(typed);
      await wait(DELETE_DELAY);
    }
    this.time.set(new Date());
    for (let typed = 0; typed < this.countLetters() && this.isTyping(); typed++) {
      this.#typed.set(typed);
      await wait(TYPE_DELAY);
    }
    this.#typed.set(Infinity);
  }

  private countLetters(): number {
    return this.text().join('').length;
  }

  private isTyping(): boolean {
    return !this.#isDestroyed && this.settingsService.textChange() === 'type';
  }
}
