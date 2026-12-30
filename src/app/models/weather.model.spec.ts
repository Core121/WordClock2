import { chooseAdvice, Condition, describeWeatherCode } from './weather.model';

describe('describeWeatherCode', () => {
  it.each([
    ['sunny', [0], 'clear-day'],
    ['mostly sunny', [1], 'mostly-clear-day'],
    ['partly cloudy', [2], 'partly-cloudy-day'],
    ['cloudy', [3], 'cloudy'],
    ['foggy', [45, 48], 'fog'],
    ['drizzly', [51, 53, 55], 'drizzle'],
    ['icy', [56, 57, 66, 67], 'sleet'],
    ['rainy', [61, 63, 65, 80, 81, 82], 'rain'],
    ['snowy', [71, 73, 75, 77, 85, 86], 'snow'],
    ['stormy', [95, 96, 97, 99], 'thunderstorms-rain'],
    ['mixed', [-1], 'thermometer'],
  ])('describes %s codes', (condition, codes, icon) => {
    for (const code of codes) {
      expect(describeWeatherCode(code).condition).toBe(condition);
      expect(describeWeatherCode(code).icon).toBe(icon);
    }
  });
});

describe('chooseAdvice', () => {
  it.each<[Condition, number, string]>([
    ['snowy', -5, 'snowy'],
    ['drizzly', 25, 'rainy'],
    ['sunny', 0, 'freezing'],
    ['cloudy', 8, 'cold'],
    ['foggy', 15, 'mild'],
    ['sunny', 24, 'warm'],
    ['sunny', 33, 'hot'],
  ])('for %s at %i°C is %s', (condition, celsius, advice) => {
    expect(chooseAdvice(condition, celsius)).toBe(advice);
  });
});
