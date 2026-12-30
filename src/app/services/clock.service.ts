import { DestroyRef, inject, Service, signal } from '@angular/core';

@Service()
export class ClockService {
  readonly #now = signal(new Date());

  /** The time, updated when the minute changes. */
  readonly now = this.#now.asReadonly();

  /** Whether Wallpaper Engine has paused the page, which holds back its timers. */
  readonly isPaused = signal(false);

  constructor() {
    const timer = setInterval(() => {
      const now = new Date();
      if (Math.floor(now.getTime() / 60_000) !== Math.floor(this.#now().getTime() / 60_000)) {
        this.#now.set(now);
      }
    }, 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }
}
