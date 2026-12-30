import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsService } from '../services/settings.service';
import { WeatherComponent } from './weather.component';

const MINUTE = 60_000;

describe('WeatherComponent', () => {
  let fixture: ComponentFixture<WeatherComponent>;
  let settings: SettingsService;
  let places: object;
  let temperature: number;
  let online: boolean;

  const fetchMock = vi.fn(async (input: string) => {
    if (!online) {
      throw new TypeError('Failed to fetch');
    }
    if (input.startsWith('https://geocoding-api.open-meteo.com/')) {
      return Response.json(places);
    }
    return Response.json({
      current: { temperature_2m: temperature },
      daily: { weather_code: [61], temperature_2m_max: [52.4], temperature_2m_min: [40.6] },
    });
  });

  const requests = (host: string) => fetchMock.mock.calls.map(([url]) => new URL(url)).filter(url => url.host === host);
  const lookups = () => requests('geocoding-api.open-meteo.com');
  const forecasts = () => requests('api.open-meteo.com');

  const weather = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.weather');
  const text = () => weather()?.textContent.replace(/\s+/g, ' ').trim();

  /** Lets signals, requests and the page settle, after moving the clock on. */
  const settle = async (ms = 0) => {
    await vi.advanceTimersByTimeAsync(ms);
    for (let i = 0; i < 5; i++) {
      fixture.detectChanges();
      await vi.advanceTimersByTimeAsync(0);
    }
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    fetchMock.mockClear();
    vi.stubGlobal('fetch', fetchMock);
    places = { results: [{ latitude: 39.7, longitude: -105 }] };
    temperature = 48.2;
    online = true;
    settings = TestBed.inject(SettingsService);
    fixture = TestBed.createComponent(WeatherComponent);
  });

  afterEach(() => {
    fixture.destroy();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('requests nothing while weather is off or has no location', async () => {
    settings.weatherLocation.set('Denver');
    await settle();

    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('  ');
    await settle(MINUTE);

    expect(fetchMock).not.toHaveBeenCalled();
    expect(weather()).toBeNull();
  });

  it('shows the weather as text', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver, CO');
    await settle();

    expect(text()).toContain("It's 48° now. rainy today, with a high of 52° and a low of 41°.");
    expect(weather()?.querySelector('.icon')).toBeNull();
    expect(lookups()[0].searchParams.get('name')).toBe('Denver, CO');
    expect(forecasts()[0].searchParams.get('latitude')).toBe('39.7');
    expect(forecasts()[0].searchParams.get('longitude')).toBe('-105');
    expect(forecasts()[0].searchParams.get('temperature_unit')).toBe('fahrenheit');
  });

  it('switches to an icon without another request', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    settings.weatherDisplay.set('icon');
    await settle();

    expect(weather()?.querySelector('.icon')?.textContent).toBe('🌧️');
    expect(weather()?.querySelector('.current')?.textContent).toBe('48°');
    expect(text()).toContain('rainy · H 52° L 41°');
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('credits Open-Meteo beside the weather', async () => {
    settings.weatherDisplay.set('icon');
    settings.weatherLocation.set('Denver');
    await settle();

    expect(weather()?.querySelector('a')?.href).toBe('https://open-meteo.com/');
  });

  it('moves between the bottom and the top', async () => {
    settings.weatherDisplay.set('icon');
    settings.weatherLocation.set('Denver');
    await settle();
    expect(weather()?.classList).not.toContain('top');

    settings.weatherPosition.set('top');
    await settle();
    expect(weather()?.classList).toContain('top');
  });

  it('gets a new forecast, but not a new location, when the unit changes', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    settings.temperatureUnit.set('celsius');
    await settle();

    expect(lookups()).toHaveLength(1);
    expect(forecasts()).toHaveLength(2);
    expect(forecasts()[1].searchParams.get('temperature_unit')).toBe('celsius');
  });

  it('refreshes every 30 minutes', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    temperature = 50;
    await settle(29 * MINUTE);
    expect(text()).toContain("It's 48°");

    await settle(MINUTE);
    expect(text()).toContain("It's 50°");
    expect(lookups()).toHaveLength(1);
  });

  it('shows nothing for an unknown location', async () => {
    places = {};
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Nowhere');
    await settle();

    expect(weather()).toBeNull();
    expect(forecasts()).toHaveLength(0);
  });

  it('shows nothing while offline, then recovers within a minute', async () => {
    online = false;
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();
    expect(weather()).toBeNull();

    online = true;
    await settle(MINUTE);
    expect(text()).toContain("It's 48°");
  });

  it('recovers when a refresh fails', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    fetchMock.mockResolvedValueOnce(new Response('', { status: 503 }));
    await settle(30 * MINUTE);
    expect(weather()).toBeNull();

    await settle(MINUTE);
    expect(text()).toContain("It's 48°");
  });
});
