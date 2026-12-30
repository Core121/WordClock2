import { Language, pick, toGridWords, toSpokenTime, weekdayName } from './language';

const HOURS = ['', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze'];
const MINUTES: Record<number, string> = {
  5: 'cinq',
  10: 'dix',
  15: 'et quart',
  20: 'vingt',
  25: 'vingt-cinq',
  30: 'et demie',
  [-25]: 'moins vingt-cinq',
  [-20]: 'moins vingt',
  [-15]: 'moins le quart',
  [-10]: 'moins dix',
  [-5]: 'moins cinq',
};

function hourWords(hour: number): string {
  if (hour % 12 === 0) {
    return hour === 0 ? 'minuit' : 'midi';
  }
  return `${HOURS[hour % 12]} ${hour % 12 === 1 ? 'heure' : 'heures'}`;
}

/** Midi and minuit are masculine, so they take "et demi". */
const minuteWords = (hour: number, minutes: number) => (minutes === 30 && hour % 12 === 0 ? 'et demi' : (MINUTES[minutes] ?? ''));

function periodOf(hour: number): string {
  if (hour % 12 === 0) {
    return '';
  } else if (hour < 12) {
    return 'du matin';
  }
  return hour < 18 ? "de l'après-midi" : 'du soir';
}

export const french: Language = {
  describeTime: time => {
    const { hour, minutes, offset } = toSpokenTime(time);
    const isOne = hour % 12 === 1;
    const openings = {
      [-1]: ['presque', 'bientôt', 'pratiquement'],
      0: ['exactement', 'précisément', ''],
      1: [isOne ? 'un peu plus' : 'un peu plus de'],
    };
    const opening = `Il est ${pick(openings[offset])}`.trim();
    const hourText = isOne && offset === 1 ? "d'une heure" : hourWords(hour);
    return {
      lines: [opening, hourText, minuteWords(hour, minutes)].filter(Boolean),
      period: periodOf(hour),
      weekday: `ce ${weekdayName(time, 'fr')}`,
    };
  },
  grid: {
    rows: [
      'IL k EST a UNE r',
      'DEUX TROIS x s',
      'QUATRE CINQ b',
      'SIX SEPT HUIT',
      'NEUF DIX ONZE',
      'MIDI MINUIT g',
      'HEURE HEURES',
      'MOINS ET o LE r',
      'VINGT t CINQ s',
      'QUART DEMIE n',
      'DIX m DEMI e x o',
    ],
    secondStart: 7,
  },
  gridWords: time => {
    const { hour, minutes } = toSpokenTime(time);
    return { first: ['IL', 'EST', ...toGridWords(hourWords(hour))], second: toGridWords(minuteWords(hour, minutes)) };
  },
  conditions: {
    sunny: 'ensoleillé',
    'mostly sunny': 'plutôt ensoleillé',
    'partly cloudy': 'partiellement nuageux',
    cloudy: 'nuageux',
    foggy: 'brumeux',
    drizzly: 'bruine',
    icy: 'pluie verglaçante',
    rainy: 'pluvieux',
    snowy: 'neigeux',
    stormy: 'orageux',
    mixed: 'variable',
  },
  describeWeather: ({ current, high, low }, condition) => `${current}° en ce moment. Aujourd'hui, ${condition}, maximum ${high}° et minimum ${low}°.`,
  advice: {
    icy: 'Attention, ça glisse dehors.',
    snowy: "Il neige aujourd'hui. Mettez vos bottes.",
    stormy: "Orages aujourd'hui. Mieux vaut rester chez soi.",
    rainy: 'Prenez un parapluie.',
    freezing: 'Il gèle. Couvrez-vous bien.',
    cold: 'Il fait froid. Prenez un pull.',
    mild: 'Un temps à veste légère.',
    warm: 'Il fait bon dehors. Pas besoin de veste.',
    hot: "Il fait chaud. Buvez de l'eau.",
  },
  highLow: ['Max', 'Min'],
  unknownLocation: location => `« ${location} » est introuvable. Essayez avec la ville seule.`,
  occasions: {
    birthday: 'Joyeux anniversaire !',
    newYear: 'Bonne année !',
    valentines: 'Joyeuse Saint-Valentin !',
    leapDay: 'Bon 29 février !',
    piDay: 'Bonne journée de Pi !',
    stPatricks: 'Joyeuse Saint-Patrick !',
    aprilFools: "Poisson d'avril !",
    starWars: 'Que la Force soit avec toi.',
    halloween: 'Joyeux Halloween !',
    christmasEve: 'Bon réveillon de Noël !',
    christmas: 'Joyeux Noël !',
    newYearsEve: "À l'année prochaine !",
  },
};
