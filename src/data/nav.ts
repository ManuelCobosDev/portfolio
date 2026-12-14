import type { L } from '../i18n/utils';

export interface NavSection {
  /** Key of the section: matches ui keys `nav.<key>` and `section.<key>`. */
  key: string;
  id: L<string>;
}

export const navSections: NavSection[] = [
  { key: 'projects', id: { es: 'proyectos', en: 'projects' } },
  { key: 'experience', id: { es: 'experiencia', en: 'experience' } },
  { key: 'contact', id: { es: 'contacto', en: 'contact' } },
];
