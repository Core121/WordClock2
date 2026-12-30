import { WordTime } from '../models/word-time.model';
import { Language, toGridWords, toSpokenTime } from './language';

const HOURS = ['TWELVE', 'ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN', 'EIGHT', 'NINE', 'TEN', 'ELEVEN'];

export const english: Language = {
  describeTime: time => {
    const { preposition, minute, hour, period, weekDay } = new WordTime(time);
    return { lines: [`It's ${preposition}`.trim(), minute, hour].filter(Boolean), period, weekday: `on ${weekDay}` };
  },
  grid: {
    rows: [
      'IT l IS a s HALF',
      'TEN QUARTER t',
      'TWENTY FIVE x',
      'PAST e r u TO z f',
      'ONE TWO THREE',
      'TWELVE FOUR v',
      'ELEVEN FIVE u',
      'SEVEN EIGHT q',
      'NINE TEN p a l k',
      's SIX e OCLOCK',
    ],
    secondStart: 4,
  },
  gridWords: time => {
    const { hour, minutes } = toSpokenTime(time);
    const first = ['IT', 'IS', ...toGridWords(new WordTime(time).minute)];
    return { first, second: minutes === 0 ? [HOURS[hour % 12], 'OCLOCK'] : [HOURS[hour % 12]] };
  },
  conditions: {
    sunny: 'sunny',
    'mostly sunny': 'mostly sunny',
    'partly cloudy': 'partly cloudy',
    cloudy: 'cloudy',
    foggy: 'foggy',
    drizzly: 'drizzly',
    icy: 'icy',
    rainy: 'rainy',
    snowy: 'snowy',
    stormy: 'stormy',
    mixed: 'mixed',
  },
  describeWeather: ({ current, high, low }, condition) => `It's ${current}° now. ${condition} today, with a high of ${high}° and a low of ${low}°.`,
  advice: {
    icy: "Careful, it's slippery out.",
    snowy: 'Snow today. Boots on.',
    stormy: 'Storms today. A good day to stay in.',
    rainy: 'Take an umbrella.',
    freezing: "It's freezing. Bundle up.",
    cold: "It's cold. Bring a sweater.",
    mild: 'Light jacket weather.',
    warm: "It's lovely out. No jacket needed.",
    hot: "It's hot. Drink some water.",
  },
  highLow: ['H', 'L'],
  unknownLocation: location => `Can't find “${location}”. Try just the city.`,
  occasions: {
    birthday: 'Happy birthday!',
    newYear: 'Happy New Year!',
    valentines: "Happy Valentine's Day!",
    leapDay: 'Happy leap day!',
    piDay: 'Happy Pi Day!',
    stPatricks: "Happy St. Patrick's Day!",
    aprilFools: 'Trust nothing today.',
    starWars: 'May the Fourth be with you.',
    halloween: 'Happy Halloween!',
    christmasEve: 'Merry Christmas Eve!',
    christmas: 'Merry Christmas!',
    newYearsEve: 'See you next year!',
  },
};
