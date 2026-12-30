import { Advice, Condition, Weather } from '../models/weather.model';
import { Occasion } from '../models/occasion.model';

export interface TimePhrase {
  /** The time, one line of words each. */
  lines: string[];
  /** The time of day, such as "in the evening". Empty at noon and midnight. */
  period: string;
  weekday: string;
}

/** Rows of a letter grid. Words are in capitals, and the letters between them are lowercase. */
export interface LetterGrid {
  rows: string[];
  /** The row that the second group of words starts from, to tell the "five" of the minutes from the hour. */
  secondStart: number;
}

export interface GridWords {
  first: string[];
  second: string[];
}

export interface Language {
  describeTime(time: Date): TimePhrase;
  grid: LetterGrid;
  gridWords(time: Date): GridWords;
  conditions: Record<Condition, string>;
  describeWeather(weather: Weather, condition: string): string;
  advice: Record<Advice, string>;
  highLow: [high: string, low: string];
  unknownLocation(location: string): string;
  occasions: Record<Occasion, string>;
}

/** The time as people say it: the nearest five minutes, and the hour those minutes count from or to. */
export interface SpokenTime {
  /** Minutes past the hour, or below zero for minutes to it. From -25 to 30. */
  minutes: number;
  /** The hour, from 0 to 23. */
  hour: number;
  /** Whether the real time is before (-1), at (0) or after (1) the time as said. */
  offset: -1 | 0 | 1;
}

export function toSpokenTime(time: Date): SpokenTime {
  const minute = time.getMinutes();
  const isNextHour = minute > 32;
  const rounded = Math.round(minute / 5) * 5;
  const remainder = minute % 5;
  return {
    minutes: isNextHour ? rounded - 60 : rounded,
    hour: (time.getHours() + (isNextHour ? 1 : 0)) % 24,
    offset: remainder === 0 ? 0 : remainder < 3 ? 1 : -1,
  };
}

export function pick(choices: string[]): string {
  return choices[Math.floor(Math.random() * choices.length)];
}

export function weekdayName(time: Date, locale: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: 'long' }).format(time);
}

/** Splits a phrase into the capitalized words of a letter grid. */
export function toGridWords(phrase: string): string[] {
  return phrase.toUpperCase().split(/[ -]/).filter(Boolean);
}
