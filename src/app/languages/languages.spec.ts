import { lightGrid } from '../letter-grid/letter-grid.component';
import { LANGUAGES, LanguageCode } from '.';

const CODES = Object.keys(LANGUAGES) as LanguageCode[];
const at = (hour: number, minute: number) => new Date(2026, 11, 30, hour, minute);
const EVERY_MINUTE = Array.from({ length: 24 * 60 }, (_, i) => at(Math.floor(i / 60), i % 60));

const litWords = (code: LanguageCode, time: Date) => {
  const { grid, gridWords } = LANGUAGES[code];
  return lightGrid(grid, gridWords(time))
    .flat()
    .filter(({ isLit }) => isLit)
    .map(({ text }) => text)
    .join('');
};

describe('languages', () => {
  beforeEach(() => vi.spyOn(Math, 'random').mockReturnValue(0));
  afterEach(() => vi.restoreAllMocks());

  it.each<[LanguageCode, number, number, string]>([
    ['en', 0, 0, "It's exactly midnight"],
    ['en', 14, 23, "It's almost twenty-five past two in the afternoon"],
    ['es', 0, 0, 'Es exactamente medianoche'],
    ['es', 12, 0, 'Es exactamente mediodía'],
    ['es', 1, 0, 'Es exactamente la una de la madrugada'],
    ['es', 12, 58, 'Es casi la una de la tarde'],
    ['es', 14, 16, 'Son un poco más de las dos y cuarto de la tarde'],
    ['es', 14, 35, 'Son exactamente las tres menos veinticinco de la tarde'],
    ['de', 12, 0, 'Es ist genau Mittag'],
    ['de', 13, 0, 'Es ist genau ein Uhr mittags'],
    ['de', 14, 15, 'Es ist genau Viertel nach zwei nachmittags'],
    ['de', 14, 25, 'Es ist genau fünf vor halb drei nachmittags'],
    ['de', 14, 11, 'Es ist etwa zehn nach zwei nachmittags'],
    ['de', 14, 31, 'Es ist kurz nach halb drei nachmittags'],
    ['de', 14, 30, 'Es ist genau halb drei nachmittags'],
    ['de', 14, 35, 'Es ist genau fünf nach halb drei nachmittags'],
    ['de', 22, 0, 'Es ist genau zehn Uhr abends'],
    ['de', 12, 30, 'Es ist genau halb eins mittags'],
    ['fr', 0, 0, 'Il est exactement minuit'],
    ['fr', 12, 30, 'Il est exactement midi et demi'],
    ['fr', 13, 0, "Il est exactement une heure de l'après-midi"],
    ['fr', 13, 1, "Il est un peu plus d'une heure de l'après-midi"],
    ['fr', 14, 1, "Il est un peu plus de deux heures de l'après-midi"],
    ['fr', 14, 30, "Il est exactement deux heures et demie de l'après-midi"],
    ['fr', 20, 45, 'Il est exactement neuf heures moins le quart du soir'],
  ])('%s says %i:%i as "%s"', (code, hour, minute, expected) => {
    const { lines, period } = LANGUAGES[code].describeTime(at(hour, minute));
    expect([...lines, period].filter(Boolean).join(' ')).toBe(expected);
  });

  it.each<[LanguageCode, string]>([
    ['en', 'on Wednesday'],
    ['es', 'este miércoles'],
    ['de', 'am Mittwoch'],
    ['fr', 'ce mercredi'],
  ])('%s names the weekday', (code, expected) => {
    expect(LANGUAGES[code].describeTime(at(9, 0)).weekday).toBe(expected);
  });

  describe.each(CODES)('%s letter grid', code => {
    const { grid, gridWords } = LANGUAGES[code];

    it('has rows of equal length', () => {
      expect(new Set(grid.rows.map(row => row.replaceAll(' ', '').length))).toEqual(new Set([11]));
    });

    it('spells out every minute of the day', () => {
      const wrong = EVERY_MINUTE.filter(time => {
        const { first, second } = gridWords(time);
        return litWords(code, time) !== [...first, ...second].join('');
      });
      expect(wrong.map(time => time.toTimeString())).toEqual([]);
    });
  });

  it.each<[LanguageCode, number, number, string]>([
    ['en', 5, 5, 'ITISFIVEPASTFIVE'],
    ['en', 5, 0, 'ITISFIVEOCLOCK'],
    ['de', 13, 0, 'ESISTEINUHR'],
    ['de', 5, 5, 'ESISTFÜNFNACHFÜNF'],
    ['es', 5, 5, 'SONLASCINCOYCINCO'],
    ['fr', 12, 30, 'ILESTMIDIETDEMI'],
  ])('%s lights %i:%i as %s', (code, hour, minute, expected) => {
    expect(litWords(code, at(hour, minute))).toBe(expected);
  });
});
