import { Service, signal } from '@angular/core';

@Service()
export class SettingsService {
  readonly backgroundColor = signal('#000');
  readonly fontColor = signal('#fff');
  readonly fontSize = signal(96);
  readonly textAlignment = signal('left');
  readonly timePeriodEnabled = signal(false);
  readonly weekDayEnabled = signal(false);
}
