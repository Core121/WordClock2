import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Coordinates } from '../models/sky.model';
import { Condition, Weather } from '../models/weather.model';
import { Background, SettingsService } from '../services/settings.service';
import { WeatherService } from '../services/weather.service';
import { BackgroundComponent } from './background.component';

const at = (hour: number) => new Date(2026, 11, 30, hour).getTime();
const SVALBARD = { latitude: 78.2, longitude: 15.6 };

describe('BackgroundComponent', () => {
  const weather = signal<Partial<Weather> | undefined>(undefined);
  const place = signal<Coordinates | undefined>(undefined);
  let fixture: ComponentFixture<BackgroundComponent>;

  const show = (background: Background, hour: number, conditionNow?: Condition) => {
    vi.setSystemTime(at(hour));
    weather.set(conditionNow && { conditionNow });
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
    TestBed.configureTestingModule({ providers: [{ provide: WeatherService, useValue: { weather, place } }] });
    place.set(undefined);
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

  it('shows an image over the solid color only', () => {
    const image = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.image');
    TestBed.inject(SettingsService).backgroundImage.set('C%3A/My%20Pictures/sun.jpg');
    show('color', 12);
    expect(image()?.style.backgroundImage).toBe('url("file:///C%3A/My%20Pictures/sun.jpg")');

    fixture.destroy();
    show('sky', 12);
    expect(image()).toBeNull();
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
    place.set(SVALBARD);
    show('sky', 12);
    expect(effects()).toEqual(['stars']);
  });

  it('keeps the same sky when the weather fails to load', () => {
    place.set({ latitude: 39.7, longitude: -105 });
    show('weather', 18, 'sunny');
    const before = gradient();
    weather.set(undefined);
    fixture.detectChanges();
    expect(gradient()).toBe(before);
  });

  it('moves on as time passes', async () => {
    show('sky', 16);
    const before = gradient();
    await vi.advanceTimersByTimeAsync(3 * 60 * 60_000);
    fixture.detectChanges();
    expect(gradient()).not.toBe(before);
  });
});
