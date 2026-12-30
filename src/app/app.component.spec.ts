import { TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { SettingsService } from './services/settings.service';

describe('AppComponent', () => {
  let settings: SettingsService;

  const applyProperties = (properties: Record<string, { value: unknown }>) => {
    globalThis.wallpaperPropertyListener.applyUserProperties(properties);
    TestBed.tick();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.createComponent(AppComponent);
    settings = TestBed.inject(SettingsService);
    TestBed.tick();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.removeAttribute('style');
  });

  it('starts with a black background', () => {
    expect(document.body.style.backgroundColor).toBe('rgb(0, 0, 0)');
  });

  it('applies Wallpaper Engine properties', () => {
    applyProperties({
      fontcolor: { value: '1 0.5 0' },
      backgroundcolor: { value: '0 0 0.2' },
      fontsize: { value: '60' },
      textalignment: { value: 'center' },
      timeperiod: { value: true },
      weekday: { value: true },
    });

    expect(settings.fontColor()).toBe('rgb(255,128,0)');
    expect(document.body.style.backgroundColor).toBe('rgb(0, 0, 51)');
    expect(settings.fontSize()).toBe(60);
    expect(settings.textAlignment()).toBe('center');
    expect(settings.timePeriodEnabled()).toBe(true);
    expect(settings.weekDayEnabled()).toBe(true);
  });

  it('changes only the properties it receives', () => {
    applyProperties({ fontsize: { value: 60 }, weekday: { value: true } });
    applyProperties({ weekday: { value: false } });

    expect(settings.weekDayEnabled()).toBe(false);
    expect(settings.fontSize()).toBe(60);
    expect(settings.fontColor()).toBe('#fff');
  });
});
