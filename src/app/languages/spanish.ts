import { Language, pick, toGridWords, toSpokenTime, weekdayName } from './language';

const HOURS = ['doce', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once'];
const MINUTES: Record<number, string> = { 5: 'cinco', 10: 'diez', 15: 'cuarto', 20: 'veinte', 25: 'veinticinco', 30: 'media' };

const hourWords = (hour: number) => `${hour % 12 === 1 ? 'la' : 'las'} ${HOURS[hour % 12]}`;
const minuteWords = (minutes: number) => (minutes === 0 ? '' : `${minutes > 0 ? 'y' : 'menos'} ${MINUTES[Math.abs(minutes)]}`);

function periodOf(hour: number): string {
  if (hour === 12) {
    return 'del mediodía';
  } else if (hour === 0 || hour >= 20) {
    return 'de la noche';
  } else if (hour < 6) {
    return 'de la madrugada';
  }
  return hour < 12 ? 'de la mañana' : 'de la tarde';
}

export const spanish: Language = {
  describeTime: time => {
    const { hour, minutes, offset } = toSpokenTime(time);
    const weekday = `este ${weekdayName(time, 'es')}`;
    if (time.getHours() % 12 === 0 && time.getMinutes() === 0) {
      return { lines: ['Es exactamente', hour === 0 ? 'medianoche' : 'mediodía'], period: '', weekday };
    }
    const verb = hour % 12 === 1 ? 'Es' : 'Son';
    const openings = {
      [-1]: ['casi', 'prácticamente'],
      0: ['exactamente', 'justo', ''],
      1: ['un poco más de'],
    };
    return {
      lines: [`${verb} ${pick(openings[offset])}`.trim(), hourWords(hour), minuteWords(minutes)].filter(Boolean),
      period: periodOf(hour),
      weekday,
    };
  },
  grid: {
    rows: [
      'ES u SON LA LAS',
      'UNA DOS TRES k',
      'CUATRO CINCO',
      'SEIS r SIETE m',
      'OCHO NUEVE t a',
      'DIEZ x ONCE p e',
      'DOCE l Y MENOS',
      'VEINTE DIEZ n',
      'VEINTICINCO',
      'MEDIA CUARTO',
      'o s CINCO p l u m',
    ],
    secondStart: 6,
  },
  gridWords: time => {
    const { hour, minutes } = toSpokenTime(time);
    return {
      first: [hour % 12 === 1 ? 'ES' : 'SON', ...toGridWords(hourWords(hour))],
      second: toGridWords(minuteWords(minutes)),
    };
  },
  conditions: {
    sunny: 'soleado',
    'mostly sunny': 'mayormente soleado',
    'partly cloudy': 'parcialmente nublado',
    cloudy: 'nublado',
    foggy: 'con niebla',
    drizzly: 'con llovizna',
    icy: 'con lluvia helada',
    rainy: 'lluvioso',
    snowy: 'con nieve',
    stormy: 'con tormentas',
    mixed: 'variable',
  },
  describeWeather: ({ current, high, low }, condition) => `Ahora ${current}°. Hoy ${condition}, con máxima de ${high}° y mínima de ${low}°.`,
  advice: {
    icy: 'Cuidado, resbala ahí fuera.',
    snowy: 'Hoy nieva. Ponte las botas.',
    stormy: 'Hoy hay tormentas. Buen día para quedarse en casa.',
    rainy: 'Lleva paraguas.',
    freezing: 'Hace un frío que pela. Abrígate bien.',
    cold: 'Hace frío. Lleva un jersey.',
    mild: 'Tiempo de chaqueta ligera.',
    warm: 'Se está de maravilla. No necesitas chaqueta.',
    hot: 'Hace calor. Bebe agua.',
  },
  highLow: ['Máx', 'Mín'],
  unknownLocation: location => `No se encuentra «${location}». Prueba solo con la ciudad.`,
  occasions: {
    birthday: '¡Feliz cumpleaños!',
    newYear: '¡Feliz Año Nuevo!',
    valentines: '¡Feliz San Valentín!',
    leapDay: '¡Feliz día bisiesto!',
    piDay: '¡Feliz Día de Pi!',
    stPatricks: '¡Feliz San Patricio!',
    aprilFools: 'No te fíes de nada hoy.',
    starWars: 'Que la Fuerza te acompañe.',
    halloween: '¡Feliz Halloween!',
    christmasEve: '¡Feliz Nochebuena!',
    christmas: '¡Feliz Navidad!',
    newYearsEve: '¡Hasta el año que viene!',
  },
};
