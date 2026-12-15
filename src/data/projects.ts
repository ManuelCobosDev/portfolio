import type { L, Lang } from '../i18n/utils';
import { SITE } from '../lib/site';

export interface ProjectImage {
  file: L<string>;
  width: number;
  height: number;
  alt: L<string>;
  caption: L<string>;
}

export interface Project {
  slug: 'lpic' | 'portfolio';
  name: L<string>;
  category: L<string>;
  summary: L<string>;
  metaDescription: L<string>;
  context: L<string>;
  contribution: L<string>;
  decision: L<string>;
  stack: string[];
  website: string;
  repository: string;
  evidence: string;
  websiteFirst?: boolean;
  image: ProjectImage;
  detailImage?: ProjectImage;
}

export const projects = [
  {
    slug: 'lpic',
    name: { es: 'Aula Linux LPIC-1', en: 'LPIC-1 Linux Classroom' },
    category: { es: 'Formación · GNU/Linux', en: 'Training · GNU/Linux' },
    summary: {
      es: 'Material interactivo, laboratorios prácticos y simulacros para preparar los exámenes 101 y 102 de administración Linux.',
      en: 'Interactive study material, hands-on labs and practice tests for the Linux administration exams 101 and 102.',
    },
    metaDescription: {
      es: 'Caso práctico del aula LPIC-1: laboratorios GNU/Linux, simulacros y la decisión técnica detrás de la cuenta atrás que sobrevive a una recarga.',
      en: 'Case study of the LPIC-1 classroom: GNU/Linux labs, mock exams and the technical decision behind a timer that survives a page reload.',
    },
    context: {
      es: 'Impartí un curso de 60 horas de administración de sistemas Linux, organizado por EIGP para el Centro de Tecnologías Avanzadas de Zaragoza dentro de los programas del INAEM. La web acompaña el estudio para los exámenes 101 y 102 del Linux Professional Institute.',
      en: 'I taught a 60-hour Linux system administration course organised by EIGP for Zaragoza’s Advanced Technologies Center as part of the INAEM programmes. The site supports preparation for Linux Professional Institute exams 101 and 102.',
    },
    contribution: {
      es: 'Diseñé laboratorios de GNU/Linux y preparé simulacros para practicar comandos y tareas de administración en el contexto del curso.',
      en: 'I designed GNU/Linux labs and prepared practice exams for learning commands and system administration tasks during the course.',
    },
    decision: {
      es: 'El simulador guarda la sesión en el navegador. Para calcular el tiempo restante, resta el tiempo transcurrido desde la marca de inicio a la duración del examen. Así, al recargar la página se recupera el intento y la cuenta atrás sigue desde el tiempo que corresponde.',
      en: 'The exam simulator saves the session in the browser. It calculates the remaining time by subtracting elapsed time since the recorded start from the exam duration. Reloading restores the attempt and shows the time that remains.',
    },
    stack: ['Angular', 'TypeScript', 'GNU/Linux'],
    website: 'https://lpic1.manuelcobos.dev/',
    repository: 'https://github.com/ManuelCobosDev/lpic-1-study-guide',
    evidence: 'https://github.com/ManuelCobosDev/lpic-1-study-guide/blob/main/src/app/core/services/exam.service.ts',
    websiteFirst: true,
    image: {
      file: { es: 'lpic-v2', en: 'lpic-v2' },
      width: 1440,
      height: 630,
      alt: {
        es: 'Portada del aula Linux con acceso al temario y un panel de progreso para los exámenes 101 y 102.',
        en: 'Linux classroom homepage with links to the syllabus and a progress panel for exams 101 and 102.',
      },
      caption: { es: 'Portada de LPIC-1 Study Guide.', en: 'LPIC-1 Study Guide homepage.' },
    },
    detailImage: {
      file: { es: 'lpic-labs-v2', en: 'lpic-labs-v2' },
      width: 1440,
      height: 900,
      alt: {
        es: 'Catálogo de laboratorios LPIC-1 con filtros y prácticas de arranque, discos y administración del sistema.',
        en: 'LPIC-1 lab catalogue showing filters and exercises on boot, disks and system administration.',
      },
      caption: { es: 'Catálogo de prácticas de GNU/Linux.', en: 'GNU/Linux hands-on lab catalogue.' },
    },
  },
  {
    slug: 'portfolio',
    name: { es: 'Este portfolio', en: 'This portfolio' },
    category: { es: 'Web estática · Astro', en: 'Static site · Astro' },
    summary: {
      es: 'Perfil técnico bilingüe con CV descargable y comprobaciones automatizadas de accesibilidad y estructura.',
      en: 'A bilingual technical profile with a downloadable CV and automated accessibility and structure checks.',
    },
    metaDescription: {
      es: 'Caso técnico de manuelcobos.dev: portfolio bilingüe en Astro, CV descargable, fuentes locales y comprobaciones de accesibilidad y calidad.',
      en: 'A technical case study of manuelcobos.dev: a bilingual Astro portfolio with a downloadable CV, local fonts and accessibility checks.',
    },
    context: {
      es: 'Este sitio reúne experiencia, proyectos y currículum en español e inglés. El código y el proceso de compilación se pueden revisar en el repositorio público.',
      en: 'This site brings together work experience, projects and a CV in Spanish and English. Its source and build process are available in the public repository.',
    },
    contribution: {
      es: 'Construí el portfolio con ayuda de IA. La revisión de la portada dio lugar a fichas de proyecto con demo y código al alcance desde la navegación principal.',
      en: 'I built the portfolio with AI assistance. The homepage review led to project pages with demos and source code accessible from the main navigation.',
    },
    decision: {
      es: 'Astro genera las rutas en el build, con metadatos de cada idioma. Las fuentes y capturas se sirven desde el propio dominio. Las comprobaciones de compilación, accesibilidad y estructura se ejecutan sobre el resultado estático.',
      en: 'Astro generates language-specific routes and metadata at build time. Fonts and screenshots are served from the same domain. Build, accessibility and structure checks run against the static output.',
    },
    stack: ['Astro', 'Tailwind CSS', 'TypeScript', 'Playwright'],
    website: SITE,
    repository: 'https://github.com/ManuelCobosDev/portfolio',
    evidence: 'https://github.com/ManuelCobosDev/portfolio/tree/main/tests/e2e',
    image: {
      file: { es: 'portfolio-v212-es', en: 'portfolio-v212-en' },
      width: 1440,
      height: 576,
      alt: {
        es: 'Portada de manuelcobos.dev con el perfil profesional, el retrato y el acceso a proyectos.',
        en: 'manuelcobos.dev homepage showing Manuel’s professional profile, portrait and projects link.',
      },
      caption: {
        es: 'Portada publicada de manuelcobos.dev en español.',
        en: 'Published English homepage of manuelcobos.dev.',
      },
    },
  },
] satisfies [Project, ...Project[]];

export const projectSectionId: L<string> = { es: 'proyectos', en: 'projects' };
export const projectSectionHref: L<string> = { es: `/#${projectSectionId.es}`, en: `/en/#${projectSectionId.en}` };

export function projectPath(lang: Lang, slug: Project['slug']): string {
  return lang === 'es' ? `/proyectos/${slug}/` : `/en/projects/${slug}/`;
}
