import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SettingsService } from '../services/settings.service';
import { WeatherComponent } from './weather.component';

const MINUTE = 60_000;

describe('WeatherComponent', () => {
  let fixture: ComponentFixture<WeatherComponent>;
  let settings: SettingsService;
  let places: Record<string, object>;
  let temperature: number;
  let online: boolean;

  const fetchMock = vi.fn(async (input: string, init: RequestInit) => {
    init.signal?.throwIfAborted();
    if (!online) {
      throw new TypeError('Failed to fetch');
    }
    if (input.startsWith('https://geocoding-api.open-meteo.com/')) {
      const place = places[new URL(input).searchParams.get('name') ?? ''];
      return Response.json(place ? { results: [place] } : {});
    }
    return Response.json({
      current: { temperature_2m: temperature, weather_code: 3 },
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
    vi.useFakeTimers({ now: new Date(2026, 0, 15, 12) });
    fetchMock.mockClear();
    vi.stubGlobal('fetch', fetchMock);
    places = {
      Denver: { name: 'Denver', admin1: 'Colorado', latitude: 39.7, longitude: -105 },
      Oslo: { name: 'Oslo', latitude: 59.9, longitude: 10.7 },
    };
    temperature = 48.2;
    online = true;
    settings = TestBed.inject(SettingsService);
    fixture = TestBed.createComponent(WeatherComponent);
  });

  afterEach(() => {
    fixture.destroy();
    vi.restoreAllMocks();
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
    settings.weatherLocation.set('Denver');
    await settle();

    expect(text()).toContain("It's 48° now. rainy today, with a high of 52° and a low of 41°.");
    expect(weather()?.querySelector('.icon')).toBeNull();
    expect(forecasts()[0].searchParams.get('latitude')).toBe('39.7');
    expect(forecasts()[0].searchParams.get('longitude')).toBe('-105');
    expect(forecasts()[0].searchParams.get('temperature_unit')).toBe('fahrenheit');
    expect(forecasts()[0].searchParams.get('timezone')).toBe('auto');
  });

  it('loads and credits the weather for a background, without showing it', async () => {
    settings.background.set('weather');
    settings.weatherLocation.set('Denver');
    await settle();

    expect(text()).toBe('Denver, Colorado · Weather data by Open-Meteo.com');
  });

  it('gives advice, whatever the unit', async () => {
    settings.weatherDisplay.set('advice');
    settings.weatherLocation.set('Denver');
    await settle();
    expect(text()).toContain('Take an umbrella.');
  });

  it('describes the weather in the chosen language', async () => {
    settings.languageCode.set('fr');
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    expect(text()).toContain("48° en ce moment. Aujourd'hui, pluvieux, maximum 52° et minimum 41°.");
  });

  it('switches to an icon without another request', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    settings.weatherDisplay.set('icon');
    await settle();

    expect(weather()?.querySelector('.icon')?.getAttribute('src')).toBe('assets/weather/rain.svg');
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
    expect(fixture.nativeElement.classList).not.toContain('top');

    settings.weatherPosition.set('top');
    await settle();
    expect(fixture.nativeElement.classList).toContain('top');
  });

  it('keeps the chosen distance from the edge, such as above the taskbar', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();
    expect(fixture.nativeElement.style.getPropertyValue('--margin')).toBe('6vh');

    settings.weatherMargin.set(10);
    await settle();
    expect(fixture.nativeElement.style.getPropertyValue('--margin')).toBe('10vh');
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

  it('refreshes soon after the computer wakes from sleep', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    temperature = 30;
    vi.setSystemTime(Date.now() + 9 * 60 * MINUTE);
    await settle(MINUTE);

    expect(text()).toContain("It's 30°");
  });

  it('refreshes when the day changes', async () => {
    vi.setSystemTime(new Date(2026, 11, 30, 23, 55));
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();

    await settle(6 * MINUTE);

    expect(forecasts()).toHaveLength(2);
  });

  it('gives up on a request that hangs, then tries again', async () => {
    const timeout = new AbortController();
    vi.spyOn(AbortSignal, 'timeout').mockReturnValueOnce(timeout.signal);
    fetchMock.mockImplementationOnce(
      (_, init) => new Promise((_resolve, reject) => init.signal?.addEventListener('abort', () => reject(init.signal?.reason)))
    );
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();
    expect(weather()).toBeNull();

    timeout.abort();
    await settle(MINUTE);
    expect(text()).toContain("It's 48°");
  });

  it('follows a change of location, and stops when turned off', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Denver');
    await settle();
    expect(text()).toContain('Denver, Colorado ·');

    settings.weatherLocation.set('Oslo');
    await settle();
    expect(text()).toContain('Oslo ·');
    expect(forecasts()[1].searchParams.get('latitude')).toBe('59.9');

    settings.weatherDisplay.set('off');
    await settle(31 * MINUTE);
    expect(weather()).toBeNull();
    expect(forecasts()).toHaveLength(2);
  });

  it.each([
    ['London, UK', 'London, GB'],
    ['Washington, DC', 'Washington, District of Columbia'],
    ['washington,d.c.', 'washington, District of Columbia'],
    ['Denver, CO', 'Denver, CO'],
  ])('searches for "%s" as "%s"', async (location, name) => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set(location);
    await settle();

    expect(lookups().map(url => url.searchParams.get('name'))).toEqual([name]);
  });

  it('says when it cannot find the location', async () => {
    settings.weatherDisplay.set('text');
    settings.weatherLocation.set('Nowhere');
    await settle();

    expect(text()).toBe("Can't find “Nowhere”. Try just the city.");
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
