import { Component, computed, inject } from '@angular/core';
import { SettingsService } from '../services/settings.service';
import { WeatherService } from '../services/weather.service';

@Component({
  selector: 'app-weather',
  templateUrl: './weather.component.html',
  styleUrls: ['./weather.component.scss'],
  host: {
    '[class.top]': "settingsService.weatherPosition() === 'top'",
    '[style.color]': 'settingsService.fontColor()',
    '[style.text-align]': 'settingsService.textAlignment()',
    '[style.font-size.px]': 'settingsService.fontSize() * 0.35',
    '[style.--margin.vh]': 'settingsService.weatherMargin()',
  },
})
export class WeatherComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly weatherService = inject(WeatherService);
  protected readonly language = computed(() => this.settingsService.language());
}
