import { describeWeatherCode } from './weather.model';

describe('describeWeatherCode', () => {
  it.each([
    ['sunny', [0]],
    ['mostly sunny', [1]],
    ['partly cloudy', [2]],
    ['cloudy', [3]],
    ['foggy', [45, 48]],
    ['drizzly', [51, 53, 55]],
    ['icy', [56, 57, 66, 67]],
    ['rainy', [61, 63, 65, 80, 81, 82]],
    ['snowy', [71, 73, 75, 77, 85, 86]],
    ['stormy', [95, 96, 97, 99]],
    ['mixed', [-1]],
  ])('describes %s codes', (condition, codes) => {
    for (const code of codes) {
      expect(describeWeatherCode(code).condition).toBe(condition);
      expect(describeWeatherCode(code).icon).not.toBe('');
    }
  });
});
