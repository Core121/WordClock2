import { Language, pick, toGridWords, toSpokenTime, weekdayName } from './language';

const HOURS = ['zwölf', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf'];
const MINUTES: Record<number, string> = {
  5: 'fünf nach',
  10: 'zehn nach',
  15: 'Viertel nach',
  20: 'zwanzig nach',
  25: 'fünf vor halb',
  30: 'halb',
  [-25]: 'fünf nach halb',
  [-20]: 'zwanzig vor',
  [-15]: 'Viertel vor',
  [-10]: 'zehn vor',
  [-5]: 'fünf vor',
};

/** From 25 past, German counts to the next hour: "halb drei" is half past two. */
function hourWords(hour: number, minutes: number): string {
  if (minutes === 0) {
    return `${hour % 12 === 1 ? 'ein' : HOURS[hour % 12]} Uhr`;
  }
  return HOURS[(minutes >= 25 ? hour + 1 : hour) % 12];
}

function periodOf(hour: number): string {
  if (hour < 5 || hour >= 23) {
    return 'nachts';
  } else if (hour < 10) {
    return 'morgens';
  } else if (hour < 12) {
    return 'vormittags';
  } else if (hour < 14) {
    return 'mittags';
  }
  return hour < 18 ? 'nachmittags' : 'abends';
}

export const german: Language = {
  describeTime: time => {
    const { hour, minutes, offset } = toSpokenTime(time);
    const weekday = `am ${weekdayName(time, 'de')}`;
    if (time.getHours() % 12 === 0 && time.getMinutes() === 0) {
      return { lines: ['Es ist genau', hour === 0 ? 'Mitternacht' : 'Mittag'], period: '', weekday };
    }
    const openings = {
      [-1]: ['fast', 'gleich', 'beinahe'],
      0: ['genau', 'exakt', ''],
      1: minutes % 30 === 0 ? ['kurz nach'] : ['etwa', 'ungefähr'],
    };
    return {
      lines: [`Es ist ${pick(openings[offset])}`.trim(), MINUTES[minutes] ?? '', hourWords(hour, minutes)].filter(Boolean),
      period: periodOf(hour),
      weekday,
    };
  },
  grid: {
    rows: [
      'ES k IST a FÜNF',
      'ZEHN ZWANZIG',
      'VIERTEL VOR m',
      'NACH x HALB y z',
      'EINS x ZWEI b o',
      'DREI EIN VIER',
      'FÜNF SECHS t k',
      'SIEBEN ACHT n',
      'NEUN ZEHN ELF',
      'ZWÖLF r s UHR e',
    ],
    secondStart: 4,
  },
  gridWords: time => {
    const { hour, minutes } = toSpokenTime(time);
    return { first: ['ES', 'IST', ...toGridWords(MINUTES[minutes] ?? '')], second: toGridWords(hourWords(hour, minutes)) };
  },
  conditions: {
    sunny: 'sonnig',
    'mostly sunny': 'meist sonnig',
    'partly cloudy': 'teils bewölkt',
    cloudy: 'bewölkt',
    foggy: 'neblig',
    drizzly: 'Nieselregen',
    icy: 'gefrierender Regen',
    rainy: 'regnerisch',
    snowy: 'Schnee',
    stormy: 'Gewitter',
    mixed: 'wechselhaft',
  },
  describeWeather: ({ current, high, low }, condition) => `Jetzt ${current}°. Heute ${condition}, Höchstwert ${high}°, Tiefstwert ${low}°.`,
  advice: {
    icy: 'Vorsicht, draußen ist es glatt.',
    snowy: 'Heute schneit es. Zieh Stiefel an.',
    stormy: 'Heute gibt es Gewitter. Bleib lieber drinnen.',
    rainy: 'Nimm einen Regenschirm mit.',
    freezing: 'Es ist eiskalt. Pack dich warm ein.',
    cold: 'Es ist kalt. Nimm einen Pullover mit.',
    mild: 'Zeit für eine leichte Jacke.',
    warm: 'Schön draußen. Du brauchst keine Jacke.',
    hot: 'Es ist heiß. Trink genug Wasser.',
  },
  highLow: ['Max', 'Min'],
  unknownLocation: location => `„${location}“ wurde nicht gefunden. Versuch es nur mit der Stadt.`,
  occasions: {
    birthday: 'Alles Gute zum Geburtstag!',
    newYear: 'Frohes neues Jahr!',
    valentines: 'Alles Liebe zum Valentinstag!',
    leapDay: 'Schönen Schalttag!',
    piDay: 'Schönen Pi-Tag!',
    stPatricks: "Schönen St. Patrick's Day!",
    aprilFools: 'Glaub heute nichts.',
    starWars: 'Möge die Macht mit dir sein.',
    halloween: 'Schönes Halloween!',
    christmasEve: 'Schönen Heiligabend!',
    christmas: 'Frohe Weihnachten!',
    newYearsEve: 'Guten Rutsch!',
  },
};
