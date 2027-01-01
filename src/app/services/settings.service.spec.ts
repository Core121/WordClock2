import { TestBed } from '@angular/core/testing';
import { SettingsService } from './settings.service';
import project from '../../wallpaper/project.json';

describe('Wallpaper Engine project', () => {
  it('offers every setting, with the same options and defaults', () => {
    const settings = TestBed.inject(SettingsService);
    const offered = Object.entries(project.general.properties);
    expect(offered.map(([key]) => key)).toEqual(settings.properties.map(({ key }) => key));

    const defaults = settings.properties.map(({ value }) => value());
    settings.apply(Object.fromEntries(offered.map(([key, { value }]) => [key, value])));
    expect(settings.properties.map(({ value }) => value())).toEqual(defaults);

    for (const property of settings.properties) {
      const { type, text, ...rest } = project.general.properties[property.key as 'clockstyle'];
      expect({ type, text }).toEqual({ type: property.type, text: property.label });
      if (property.type === 'combo') {
        expect(rest.options).toEqual(property.options);
      }
      if (property.type === 'slider') {
        expect(rest).toMatchObject({ min: property.min, max: property.max, fraction: false });
      }
    }
  });
});
