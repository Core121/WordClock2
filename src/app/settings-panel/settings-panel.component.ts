import { Component, computed, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { SavedSettingsService } from '../services/saved-settings.service';
import { SettingsService } from '../services/settings.service';

const HIDE_DELAY = 3000;

@Component({
  selector: 'app-settings-panel',
  templateUrl: './settings-panel.component.html',
  styleUrls: ['./settings-panel.component.scss'],
  host: {
    '(document:pointermove)': 'showButton()',
    '(document:pointerdown)': 'showButton()',
    '(keydown.escape)': 'close()',
  },
})
export class SettingsPanelComponent {
  private readonly settingsService = inject(SettingsService);
  private readonly savedSettingsService = inject(SavedSettingsService);
  private readonly button = viewChild.required<ElementRef<HTMLButtonElement>>('button');

  protected readonly isOpen = signal(false);
  protected readonly isButtonShown = signal(false);
  protected readonly copyStatus = signal('');
  protected readonly properties = computed(() =>
    this.settingsService.properties.filter(({ type, isShown }) => type !== 'file' && (isShown?.() ?? true))
  );

  #hideTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.#hideTimer));
  }

  protected showButton(): void {
    this.isButtonShown.set(true);
    clearTimeout(this.#hideTimer);
    this.#hideTimer = setTimeout(() => this.isButtonShown.set(false), HIDE_DELAY);
  }

  protected toggle(): void {
    this.isOpen.update(isOpen => !isOpen);
    this.copyStatus.set('');
  }

  protected close(): void {
    if (this.isOpen()) {
      this.isOpen.set(false);
      this.button().nativeElement.focus();
    }
  }

  protected change(key: string, value: string | boolean): void {
    this.settingsService.apply({ [key]: value });
    this.savedSettingsService.save(key);
    this.copyStatus.set('');
  }

  protected reset(): void {
    this.settingsService.reset();
    this.savedSettingsService.save();
    this.copyStatus.set('');
  }

  protected async copyLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.savedSettingsService.shareLink());
      this.copyStatus.set('Link copied');
    } catch {
      this.copyStatus.set("Couldn't copy the link");
    }
  }
}
