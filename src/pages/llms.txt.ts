import type { APIRoute } from 'astro';
import { profile } from '../data/profile';
import { projects, projectPath } from '../data/projects';
import { pick } from '../i18n/utils';
import { CV_PDF_PATH, SITE } from '../lib/site';

export const GET: APIRoute = async () => {
  const pages = [
    `- [Inicio](${SITE}/): presentación, proyectos, experiencia, stack, formación y contacto`,
    `- [CV](${SITE}/cv/): currículum imprimible`,
    `- [CV en PDF (español)](${SITE}${CV_PDF_PATH})`,
    `- [English home](${SITE}/en/)`,
    `- [English résumé](${SITE}/en/cv/)`,
    ...projects.flatMap((project) => [
      `- [${pick(project.name, 'es')}](${SITE}${projectPath('es', project.slug)})`,
      `- [${pick(project.name, 'en')}](${SITE}${projectPath('en', project.slug)})`,
    ]),
  ];

  const text = `# ${profile.name}

> ${pick(profile.role, 'es')}. ${pick(profile.location, 'es')}. ${pick(profile.workMode, 'es')} / ${pick(profile.role, 'en')}. ${pick(profile.location, 'en')}. ${pick(profile.workMode, 'en')}.

## Datos / Facts

- Nombre / Name: ${profile.name}
- Rol / Role: ${pick(profile.roleShort, 'es')} / ${pick(profile.roleShort, 'en')}
- Empresa actual / Current company: ${profile.employer} (cliente / client: ${profile.client})
- Ubicación / Location: ${pick(profile.location, 'es')} / ${pick(profile.location, 'en')}
- Modalidad / Work mode: ${pick(profile.workMode, 'es')} / ${pick(profile.workMode, 'en')}
- Idiomas / Languages: ${pick(profile.languages, 'es')} / ${pick(profile.languages, 'en')}
- Stack principal / Core stack: ${pick(profile.mainStack, 'es')}
- Correo / Email: ${profile.email}

## Páginas / Pages

${pages.join('\n')}

## Perfiles / Profiles

- [LinkedIn](${profile.linkedin})
- [GitHub](${profile.github})
- [ORCID](${profile.orcid})
`;

  return new Response(text, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
