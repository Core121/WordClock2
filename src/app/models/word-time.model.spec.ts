import { WordTime } from './word-time.model';

// December 30, 2026 is a Wednesday
const at = (hour: number, minute: number, second = 0) => new WordTime(new Date(2026, 11, 30, hour, minute, second));

const phrase = ({ minute, hour }: WordTime) => [minute, hour].filter(Boolean).join(' ');

describe('WordTime', () => {
  afterEach(() => vi.restoreAllMocks());

  describe('time in words', () => {
    it.each([
      [0, 0, 'midnight'],
      [0, 1, 'twelve'],
      [0, 10, 'ten past twelve'],
      [0, 32, 'half past twelve'],
      [0, 33, 'twenty-five to one'],
      [1, 0, 'one'],
      [9, 5, 'five past nine'],
      [9, 15, 'quarter past nine'],
      [9, 20, 'twenty past nine'],
      [9, 25, 'twenty-five past nine'],
      [9, 40, 'twenty to ten'],
      [9, 45, 'quarter to ten'],
      [9, 50, 'ten to ten'],
      [9, 55, 'five to ten'],
      [11, 58, 'twelve'],
      [12, 0, 'high noon'],
      [12, 1, 'twelve'],
      [12, 33, 'twenty-five to one'],
      [13, 0, 'one'],
      [23, 32, 'half past eleven'],
      [23, 33, 'twenty-five to twelve'],
      [23, 58, 'twelve'],
    ])('reads %i:%i as "%s"', (hour, minute, expected) => {
      expect(phrase(at(hour, minute))).toBe(expected);
    });

    it('names the hour at every minute of the day', () => {
      const missing = Array.from({ length: 24 * 60 }, (_, i) => at(Math.floor(i / 60), i % 60))
        .filter(time => !time.hour)
        .map(time => time.currentTime.toTimeString());

      expect(missing).toEqual([]);
    });

    it('does not change within a minute', () => {
      expect(phrase(at(1, 32, 0))).toBe('half past one');
      expect(phrase(at(1, 32, 59))).toBe('half past one');
    });
  });

  describe('preposition', () => {
    it.each([
      [0, 'exactly', 'on the dot of'],
      [1, 'a little after', 'a smidge after'],
      [2, 'a little after', 'a smidge after'],
      [3, 'almost', 'a hair before'],
      [4, 'almost', 'a hair before'],
      [5, 'exactly', 'on the dot of'],
    ])('fits %i minutes past the hour', (minute, first, last) => {
      const random = vi.spyOn(Math, 'random');

      random.mockReturnValue(0);
      expect(at(9, minute).preposition).toBe(first);

      random.mockReturnValue(0.999);
      expect(at(9, minute).preposition).toBe(last);
    });
  });

  describe('time of day', () => {
    it.each([
      [0, 0, ''],
      [0, 1, 'at night'],
      [4, 32, 'at night'],
      [4, 33, 'in the morning'],
      [11, 32, 'in the morning'],
      [12, 0, ''],
      [12, 1, 'in the afternoon'],
      [16, 33, 'in the evening'],
      [20, 33, 'at night'],
      [23, 59, 'at night'],
    ])('at %i:%i is "%s"', (hour, minute, expected) => {
      expect(at(hour, minute).period).toBe(expected);
    });
  });

  it.each(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'].map((name, i) => [name, i] as const))(
    'names %s',
    (name, i) => {
      // December 27, 2026 is a Sunday
      expect(new WordTime(new Date(2026, 11, 27 + i, 9)).weekDay).toBe(name);
    }
  );
});
