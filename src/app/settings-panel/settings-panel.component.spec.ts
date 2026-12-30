import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SavedSettingsService } from '../services/saved-settings.service';
import { SettingsService } from '../services/settings.service';
import { SettingsPanelComponent } from './settings-panel.component';

describe('SettingsPanelComponent', () => {
  let fixture: ComponentFixture<SettingsPanelComponent>;
  let settings: SettingsService;

  const page = () => fixture.nativeElement as HTMLElement;
  const gear = () => page().querySelector<HTMLButtonElement>('.gear')!;
  const button = (name: string) => [...page().querySelectorAll('button')].find(({ textContent }) => textContent.trim() === name)!;
  const field = <T extends HTMLElement>(label: string) =>
    [...page().querySelectorAll('label')].find(({ textContent }) => textContent.trim().startsWith(label))?.querySelector<T>('input, select') as
      T | undefined;
  const enter = (label: string, value: string, event = 'change') => {
    const input = field<HTMLInputElement>(label)!;
    input.value = value;
    input.dispatchEvent(new Event(event));
    fixture.detectChanges();
  };

  beforeEach(() => {
    localStorage.clear();
    settings = TestBed.inject(SettingsService);
    fixture = TestBed.createComponent(SettingsPanelComponent);
    fixture.detectChanges();
    gear().click();
    fixture.detectChanges();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    history.replaceState(null, '', location.pathname);
  });

  it('changes settings', () => {
    enter('Text color', '#ff8000', 'input');
    enter('Text size', '60', 'input');
    enter('Language', 'de');
    field<HTMLInputElement>('Weekday')!.click();

    expect(settings.fontColor()).toBe('#ff8000');
    expect(settings.fontSize()).toBe(60);
    expect(settings.languageCode()).toBe('de');
    expect(settings.weekDayEnabled()).toBe(true);
  });

  it('shows only the settings that matter', () => {
    expect(field('Location')).toBeUndefined();
    enter('Background', 'weather');
    expect(field('Location')).toBeDefined();
    expect(field('Background color')).toBeUndefined();
  });

  it('remembers settings, and forgets them on reset', () => {
    enter('Text size', '60', 'input');
    settings.fontSize.set(96);
    TestBed.inject(SavedSettingsService).load();
    expect(settings.fontSize()).toBe(60);

    button('Reset').click();
    expect(settings.fontSize()).toBe(96);
    TestBed.inject(SavedSettingsService).load();
    expect(settings.fontSize()).toBe(96);
  });

  it('uses the saved settings only when the address has none', () => {
    enter('Text size', '60', 'input');
    settings.reset();
    history.replaceState(null, '', '?language=fr');
    TestBed.inject(SavedSettingsService).load();

    expect(settings.languageCode()).toBe('fr');
    expect(settings.fontSize()).toBe(96);
  });

  it('leaves saved settings alone when changing a shared clock', () => {
    enter('Language', 'de');
    enter('Birthday', '5-14');
    history.replaceState(null, '', '?background=sky');
    settings.reset();
    TestBed.inject(SavedSettingsService).load();
    fixture.detectChanges();
    expect(settings.birthday()).toBe('5-14');

    enter('Text size', '60', 'input');
    enter('Birthday', '6-15');
    expect(JSON.parse(localStorage.getItem('wordclock2.settings')!)).toEqual({ language: 'de', birthday: '6-15' });
    expect(location.search).toBe('?fontsize=60&background=sky');
  });

  it('ignores damaged saved settings', () => {
    localStorage.setItem('wordclock2.settings', '{oops');
    expect(() => TestBed.inject(SavedSettingsService).load()).not.toThrow();
  });

  it('copies a link that restores the settings, without the birthday', async () => {
    const writeText = vi.fn(async (link: string) => void link);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    enter('Text color', '#ff8000', 'input');
    enter('Birthday', '5-14');
    enter('Background', 'weather');
    enter('Location', 'Denver, CO');
    button('Copy link').click();

    const link = new URL(writeText.mock.calls[0][0]);
    expect(Object.fromEntries(link.searchParams)).toEqual({ fontcolor: 'ff8000', background: 'weather', weatherlocation: 'Denver, CO' });

    settings.reset();
    history.replaceState(null, '', link.search);
    TestBed.inject(SavedSettingsService).load();
    expect(settings.fontColor()).toBe('#ff8000');
    expect(settings.weatherLocation()).toBe('Denver, CO');
  });

  it('closes on Escape', () => {
    field<HTMLInputElement>('Text size')!.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(page().querySelector('.panel')).toBeNull();
    expect(gear().getAttribute('aria-expanded')).toBe('false');
  });
});
