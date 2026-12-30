import { Component, inject } from '@angular/core';
import { SettingsService } from '../services/settings.service';
import { WeatherService } from '../services/weather.service';

@Component({
  selector: 'app-weather',
  templateUrl: './weather.component.html',
  styleUrls: ['./weather.component.scss'],
})
export class WeatherComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly weather = inject(WeatherService).weather;
}
