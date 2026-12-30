import { english } from './english';
import { french } from './french';
import { german } from './german';
import { Language } from './language';
import { spanish } from './spanish';

export type LanguageCode = 'en' | 'es' | 'de' | 'fr';

export const LANGUAGES: Record<LanguageCode, Language> = { en: english, es: spanish, de: german, fr: french };
