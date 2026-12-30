import { sunAt } from './sky.model';

const DENVER = { latitude: 39.74, longitude: -104.98 };
const REYKJAVIK = { latitude: 64.15, longitude: -21.94 };

describe('sunAt', () => {
  // The sun's center is 0.83° below the horizon at sunrise and sunset
  it.each([
    ['Denver sunrise', '2026-12-30T14:21:00Z', DENVER, true],
    ['Denver sunset', '2026-12-30T23:45:00Z', DENVER, false],
    ['Reykjavik sunrise', '2026-06-21T02:55:00Z', REYKJAVIK, true],
    ['Reykjavik sunset', '2026-06-22T00:03:00Z', REYKJAVIK, false],
  ])('finds the %s', (_, time, place, isRising) => {
    const sun = sunAt(new Date(time), place);
    expect(Math.abs(sun.height + 0.83)).toBeLessThan(0.7);
    expect(sun.isRising).toBe(isRising);
  });
});
