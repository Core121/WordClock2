import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ClockService } from '../services/clock.service';
import { SettingsService } from '../services/settings.service';
import { FuzzyTimeComponent } from './fuzzy-time.component';

describe('FuzzyTimeComponent', () => {
  let fixture: ComponentFixture<FuzzyTimeComponent>;

  const clock = () => (fixture.nativeElement as HTMLElement).querySelector<HTMLElement>('.clock-text');
  const text = () => clock()?.textContent.replace(/\s+/g, ' ').trim();

  const createAt = (hour: number, minute: number, second = 0) => {
    vi.setSystemTime(new Date(2026, 11, 30, hour, minute, second));
    fixture = TestBed.createComponent(FuzzyTimeComponent);
    fixture.detectChanges();
  };

  const advance = async (ms: number) => {
    await vi.advanceTimersByTimeAsync(ms);
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('shows the time in words', () => {
    createAt(0, 10);

    expect(text()).toBe("It's exactly ten past twelve");
  });

  it('keeps the same text until the minute changes', async () => {
    createAt(9, 0, 0);
    const before = clock();

    await advance(59_000);

    expect(clock()).toBe(before);
  });

  it('clears the time briefly, then shows the new one', async () => {
    createAt(9, 0, 59);

    await advance(1_000);
    expect(clock()).toBeNull();

    await advance(100);
    expect(text()).toBe("It's a little after nine");
  });

  it('changes at once', async () => {
    TestBed.inject(SettingsService).textChange.set('instant');
    createAt(9, 0, 59);
    await advance(1_000);
    expect(text()).toBe("It's a little after nine");
  });

  it('shows the whole time if paused while typing', async () => {
    TestBed.inject(SettingsService).textChange.set('type');
    createAt(9, 0, 59);
    await advance(1_400);
    const untyped = () => [...clock()!.querySelectorAll('.untyped')].map(({ textContent }) => textContent.trim()).join('');
    expect(untyped()).not.toBe('');

    TestBed.inject(ClockService).isPaused.set(true);
    fixture.detectChanges();
    expect(untyped()).toBe('');
  });

  it('keeps the wording when the weekday is turned on', () => {
    createAt(9, 0);
    vi.mocked(Math.random).mockReturnValue(0.3);
    TestBed.inject(SettingsService).weekDayEnabled.set(true);
    fixture.detectChanges();
    expect(text()).toBe("It's exactly nine on Wednesday");
  });

  it('deletes the time, then types the new one', async () => {
    const shown = () =>
      [...clock()!.children]
        .map(line => line.querySelector('span:not(.untyped)')?.textContent)
        .join(' ')
        .trim();
    TestBed.inject(SettingsService).textChange.set('type');
    createAt(9, 0, 59);
    await advance(1_100);
    expect("It's exactly nine").toContain(shown());
    expect(shown()).not.toBe("It's exactly nine");

    await advance(500);
    await advance(400);
    expect("It's a little after nine").toContain(shown());
    expect(shown()).not.toBe("It's a little after nine");

    await advance(3_000);
    expect(shown()).toBe("It's a little after nine");
  });

  it('shows the time of day and weekday only when enabled', () => {
    const settings = TestBed.inject(SettingsService);
    createAt(9, 0);
    expect(text()).toBe("It's exactly nine");

    settings.timePeriodEnabled.set(true);
    settings.weekDayEnabled.set(true);
    fixture.detectChanges();

    expect(text()).toBe("It's exactly nine in the morning on Wednesday");
  });

  it('applies text settings as they change', () => {
    const settings = TestBed.inject(SettingsService);
    createAt(9, 0);

    settings.fontColor.set('rgb(255, 0, 0)');
    settings.fontSize.set(40);
    settings.textAlignment.set('center');
    fixture.detectChanges();

    expect(clock()?.style.color).toBe('rgb(255, 0, 0)');
    expect(clock()?.style.fontSize).toBe('40px');
    expect(clock()?.style.textAlign).toBe('center');
  });
});
