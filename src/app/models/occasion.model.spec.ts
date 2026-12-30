import { findOccasion } from './occasion.model';

describe('findOccasion', () => {
  it('finds holidays only when they are on', () => {
    const christmas = new Date(2026, 11, 25);
    expect(findOccasion(christmas, '', true)).toBe('christmas');
    expect(findOccasion(christmas, '', false)).toBeUndefined();
    expect(findOccasion(new Date(2026, 11, 26), '', true)).toBeUndefined();
  });

  it.each(['12-25', '12/25', ' 12 - 25 '])('puts the birthday "%s" first', birthday => {
    expect(findOccasion(new Date(2026, 11, 25), birthday, true)).toBe('birthday');
    expect(findOccasion(new Date(2026, 11, 25), birthday, false)).toBe('birthday');
  });

  it.each(['', 'soon', '12', '1990-12-25'])('ignores the birthday "%s"', birthday => {
    expect(findOccasion(new Date(2026, 11, 25), birthday, false)).toBeUndefined();
  });
});
