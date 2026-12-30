import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Condition, Weather } from '../models/weather.model';
import { Background, SettingsService } from '../services/settings.service';
import { WeatherService } from '../services/weather.service';
import { BackgroundComponent } from './background.component';

const at = (hour: number) => new Date(2026, 11, 30, hour).getTime();

describe('BackgroundComponent', () => {
  const weather = signal<Partial<Weather> | undefined>(undefined);
  let fixture: ComponentFixture<BackgroundComponent>;

  const show = (background: Background, hour: number, conditionNow?: Condition, changes: Partial<Weather> = {}) => {
    vi.setSystemTime(at(hour));
    weather.set(conditionNow && { conditionNow, isDay: true, sunrise: at(7), sunset: at(17), ...changes });
    TestBed.inject(SettingsService).background.set(background);
    fixture = TestBed.createComponent(BackgroundComponent);
    vi.advanceTimersByTime(1000);
    fixture.detectChanges();
  };
  const sky = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.sky');
  const effects = () => [...(sky()?.children ?? [])].map(({ classList }) => [...classList].find(name => name !== 'effect'));
  const gradient = () => sky()?.style.backgroundImage;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({ providers: [{ provide: WeatherService, useValue: { weather } }] });
  });
  afterEach(() => vi.useRealTimers());

  it('draws nothing over a solid color', () => {
    show('color', 12, 'rainy');
    expect(sky()).toBeNull();
  });

  it('changes the sky through the day, without weather', () => {
    show('sky', 12);
    const noon = gradient();
    expect(effects()).toEqual([]);

    fixture.destroy();
    show('sky', 23);
    expect(gradient()).not.toBe(noon);
    expect(effects()).toEqual(['stars']);
  });

  it('keeps the weather out of the plain sky', () => {
    show('sky', 12, 'stormy');
    expect(effects()).toEqual([]);
  });

  it.each<[Condition, string[]]>([
    ['sunny', []],
    ['foggy', ['fog']],
    ['rainy', ['clouds', 'rain']],
    ['snowy', ['clouds', 'snow']],
    ['stormy', ['clouds', 'rain', 'lightning']],
  ])('draws %s weather', (condition, expected) => {
    show('weather', 12, condition);
    expect(effects()).toEqual(expected);
  });

  it('hides the stars behind clouds', () => {
    show('weather', 23, 'cloudy');
    expect(effects()).toEqual(['clouds']);
  });

  it('follows the sun where it never rises', () => {
    show('weather', 12, 'sunny', { isDay: false, sunrise: 0, sunset: 0 });
    expect(effects()).toEqual(['stars']);
  });

  it('moves on as time passes', async () => {
    show('sky', 16);
    const before = gradient();
    await vi.advanceTimersByTimeAsync(3 * 60 * 60_000);
    fixture.detectChanges();
    expect(gradient()).not.toBe(before);
  });
});
