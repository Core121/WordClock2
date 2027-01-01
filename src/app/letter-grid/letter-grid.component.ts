import { Component, computed, inject } from '@angular/core';
import { GridWords, LetterGrid } from '../languages/language';
import { ClockService } from '../services/clock.service';
import { OccasionService } from '../services/occasion.service';
import { DEFAULT_CLOCK_MARGIN, DEFAULT_WEATHER_MARGIN, SettingsService } from '../services/settings.service';

interface Letter {
  text: string;
  isLit: boolean;
}

/** Lights each word in turn, reading on from the word before. */
export function lightGrid({ rows, secondStart }: LetterGrid, { first, second }: GridWords): Letter[][] {
  const remaining = [...first];
  return rows.map((row, i) => {
    if (i === secondStart) {
      remaining.push(...second);
    }
    return row.split(' ').flatMap(word => {
      const isLit = word === remaining[0];
      if (isLit) {
        remaining.shift();
      }
      return [...word].map(letter => ({ text: letter.toUpperCase(), isLit }));
    });
  });
}

@Component({
  selector: 'app-letter-grid',
  templateUrl: './letter-grid.component.html',
  styleUrls: ['./letter-grid.component.scss'],
  host: {
    '[style.color]': 'settingsService.fontColor()',
    '[class.has-message]': '!!occasionService.message()',
    '[style.--size.px]': 'settingsService.fontSize()',
    '[style.--extra-margin.vh]': 'extraMargin()',
    '[style.--rows]': 'rows().length',
    '[style.justify-content]': 'settingsService.textAlignment()',
  },
})
export class LetterGridComponent {
  protected readonly settingsService = inject(SettingsService);
  protected readonly occasionService = inject(OccasionService);
  private readonly now = inject(ClockService).now;

  protected readonly rows = computed(() => {
    const language = this.settingsService.language();
    return lightGrid(language.grid, language.gridWords(this.now()));
  });

  /** How much further from their edges, in vh, the clock and weather sit than by default. The grid gives up that room. */
  protected readonly extraMargin = computed(() => {
    const { clockPosition, clockMargin, weatherMargin, usesWeather } = this.settingsService;
    const clock = clockPosition() === 'middle' ? 0 : clockMargin() - DEFAULT_CLOCK_MARGIN;
    const weather = usesWeather() ? weatherMargin() - DEFAULT_WEATHER_MARGIN : 0;
    return clock + weather;
  });

  protected readonly label = computed(() => this.settingsService.language().describeTime(this.now()).lines.join(' '));
}
