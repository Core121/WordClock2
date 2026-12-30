import { findPlace, getForecast, isSampleWeather } from './weather-api.demo';

describe('demo weather', () => {
  it('is the same everywhere, without any requests', async () => {
    const request = vi.spyOn(globalThis, 'fetch');
    const { signal } = new AbortController();
    const place = await findPlace('London', signal);
    expect(isSampleWeather).toBe(true);
    expect(place?.name).toBe('Denver');
    expect((await getForecast(place!, 'celsius', signal)).current.temperature_2m).toBe(18);
    expect((await getForecast(place!, 'fahrenheit', signal)).current.temperature_2m).toBeCloseTo(64.4);
    expect(request).not.toHaveBeenCalled();
    request.mockRestore();
  });
});
