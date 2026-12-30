/** Days of the year with a message, as month and day. */
const DATES = {
  '1-1': 'newYear',
  '2-14': 'valentines',
  '2-29': 'leapDay',
  '3-14': 'piDay',
  '3-17': 'stPatricks',
  '4-1': 'aprilFools',
  '5-4': 'starWars',
  '10-31': 'halloween',
  '12-24': 'christmasEve',
  '12-25': 'christmas',
  '12-31': 'newYearsEve',
} as const;

export type Occasion = 'birthday' | (typeof DATES)[keyof typeof DATES];

/** Finds the occasion on a date. The birthday is a month and day, such as 5-14 or 05/14. */
export function findOccasion(date: Date, birthday: string, specialDays: boolean): Occasion | undefined {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const [, birthMonth, birthDay] = /^\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*$/.exec(birthday) ?? [];
  if (Number(birthMonth) === month && Number(birthDay) === day) {
    return 'birthday';
  }
  return specialDays ? DATES[`${month}-${day}` as keyof typeof DATES] : undefined;
}
