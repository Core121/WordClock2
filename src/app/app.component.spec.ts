import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AppComponent } from './app.component';
import { SettingsService } from './services/settings.service';

describe('AppComponent', () => {
  let settings: SettingsService;

  let fixture: ComponentFixture<AppComponent>;
  const page = () => fixture.nativeElement as HTMLElement;

  const applyProperties = (properties: Record<string, { value: unknown }>) => {
    globalThis.wallpaperPropertyListener.applyUserProperties(properties);
    TestBed.tick();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    localStorage.clear();
    fixture = TestBed.createComponent(AppComponent);
    settings = TestBed.inject(SettingsService);
    TestBed.tick();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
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

    expect(settings.fontColor()).toBe('#ff8000');
    expect(document.body.style.backgroundColor).toBe('rgb(0, 0, 51)');
    expect(settings.fontSize()).toBe(60);
    expect(settings.textAlignment()).toBe('center');
    expect(settings.timePeriodEnabled()).toBe(true);
    expect(settings.weekDayEnabled()).toBe(true);
  });

  it('applies weather properties', () => {
    applyProperties({
      weather: { value: 'icon' },
      weatherposition: { value: 'top' },
      weatherlocation: { value: 'Denver' },
      temperatureunit: { value: 'celsius' },
    });

    expect(settings.weatherDisplay()).toBe('icon');
    expect(settings.weatherPosition()).toBe('top');
    expect(settings.weatherLocation()).toBe('Denver');
    expect(settings.temperatureUnit()).toBe('celsius');
  });

  it('uses the defaults for unknown weather values', () => {
    applyProperties({ weather: { value: 'icon' }, weatherposition: { value: 'top' }, temperatureunit: { value: 'celsius' } });
    applyProperties({ weather: { value: 'hologram' }, weatherposition: { value: 'left' }, temperatureunit: { value: 'kelvin' } });

    expect(settings.weatherDisplay()).toBe('off');
    expect(settings.weatherPosition()).toBe('bottom');
    expect(settings.temperatureUnit()).toBe('fahrenheit');
  });

  it('reads weather settings from the page address', () => {
    history.replaceState(null, '', '?weather=text&weatherlocation=Denver,+CO&weatherposition=top&temperatureunit=celsius');
    try {
      TestBed.createComponent(AppComponent);
    } finally {
      history.replaceState(null, '', location.pathname);
    }

    expect(settings.weatherDisplay()).toBe('text');
    expect(settings.weatherLocation()).toBe('Denver, CO');
    expect(settings.weatherPosition()).toBe('top');
    expect(settings.temperatureUnit()).toBe('celsius');
  });

  it('switches to the letter grid', () => {
    applyProperties({ clockstyle: { value: 'grid' } });
    fixture.detectChanges();

    expect(page().querySelector('app-letter-grid .lit')).not.toBeNull();
    expect(page().querySelector('app-fuzzy-time')).toBeNull();
  });

  it('shows the birthday message in the chosen language', () => {
    vi.setSystemTime(new Date(2026, 4, 14, 9));
    vi.advanceTimersByTime(1000);
    applyProperties({ birthday: { value: '5-14' }, language: { value: 'es' } });
    fixture.detectChanges();

    expect(page().querySelector('app-occasion')?.textContent).toBe('¡Feliz cumpleaños!');
    expect(document.documentElement.lang).toBe('es');
  });

  it('moves the clock', () => {
    applyProperties({ clockposition: { value: 'bottom' } });
    fixture.detectChanges();
    expect(page().querySelector('.layout')?.classList).toContain('bottom');
  });

  it('hides its own settings panel in Wallpaper Engine', () => {
    fixture.detectChanges();
    expect(page().querySelector('app-settings-panel')).not.toBeNull();

    applyProperties({});
    fixture.detectChanges();
    expect(page().querySelector('app-settings-panel')).toBeNull();
  });

  it('ignores values it cannot read', () => {
    applyProperties({ fontsize: { value: 'huge' }, fontcolor: { value: 'red;' }, unknown: { value: 1 } });

    expect(settings.fontSize()).toBe(96);
    expect(settings.fontColor()).toBe('#ffffff');
  });

  it('changes only the properties it receives', () => {
    applyProperties({ fontsize: { value: 60 }, weekday: { value: true } });
    applyProperties({ weekday: { value: false } });

    expect(settings.weekDayEnabled()).toBe(false);
    expect(settings.fontSize()).toBe(60);
    expect(settings.fontColor()).toBe('#ffffff');
  });
});
