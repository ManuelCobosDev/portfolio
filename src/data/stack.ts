import type { L } from '../i18n/utils';

export interface CoreTech {
  icon: string;
  label: string;
  color: string;
}

export const coreTech: CoreTech[] = [
  { icon: 'devicon-plain:java', label: 'Java', color: '#e76f00' },
  { icon: 'simple-icons:springboot', label: 'Spring Boot', color: '#6db33f' },
  { icon: 'simple-icons:apachekafka', label: 'Kafka', color: 'light-dark(#30343b, #f1f1f1)' },
  { icon: 'simple-icons:rabbitmq', label: 'RabbitMQ', color: '#ff6600' },
  { icon: 'simple-icons:angular', label: 'Angular', color: 'light-dark(#dd0031, #ff4968)' },
  { icon: 'simple-icons:typescript', label: 'TypeScript', color: '#3178c6' },
  { icon: 'simple-icons:postgresql', label: 'PostgreSQL', color: 'light-dark(#336791, #78a9d1)' },
  { icon: 'simple-icons:docker', label: 'Docker', color: '#2496ed' },
  { icon: 'simple-icons:kubernetes', label: 'Kubernetes', color: '#326ce5' },
  { icon: 'simple-icons:githubactions', label: 'GitHub Actions', color: '#2088ff' },
];

export interface StackGroup {
  label: L<string>;
  items: L<string[]>;
}

export const stackGroups: StackGroup[] = [
  {
    label: { es: 'Backend', en: 'Backend' },
    items: {
      es: [
        'Java 17',
        'Java 21',
        'Spring Boot 3 y 4',
        'Spring MVC',
        'Spring Security',
        'Spring Data JPA',
        'Spring Batch',
        'Microservicios',
        'REST APIs',
        'Arquitectura hexagonal',
        'DDD',
        'TDD',
        'API-first (OpenAPI)',
      ],
      en: [
        'Java 17',
        'Java 21',
        'Spring Boot 3 and 4',
        'Spring MVC',
        'Spring Security',
        'Spring Data JPA',
        'Spring Batch',
        'Microservices',
        'REST APIs',
        'Hexagonal Architecture',
        'DDD',
        'TDD',
        'API-first (OpenAPI)',
      ],
    },
  },
  {
    label: { es: 'Frontend', en: 'Frontend' },
    items: {
      es: [
        'Angular 15–22 (migraciones completas hasta la 20)',
        'TypeScript',
        'RxJS',
        'Signals',
        'Angular Material',
        'NgRx',
        'Vitest',
      ],
      en: [
        'Angular 15–22 (full migrations up to 20)',
        'TypeScript',
        'RxJS',
        'Signals',
        'Angular Material',
        'NgRx',
        'Vitest',
      ],
    },
  },
  {
    label: { es: 'Mensajería y eventos', en: 'Messaging and events' },
    items: {
      es: ['Apache Kafka', 'RabbitMQ', 'WebSockets'],
      en: ['Apache Kafka', 'RabbitMQ', 'WebSockets'],
    },
  },
  {
    label: { es: 'Bases de datos', en: 'Databases' },
    items: {
      es: ['PostgreSQL', 'Oracle', 'SQL Server', 'MySQL', 'MongoDB', 'SQL'],
      en: ['PostgreSQL', 'Oracle', 'SQL Server', 'MySQL', 'MongoDB', 'SQL'],
    },
  },
  {
    label: { es: 'DevOps y calidad', en: 'DevOps and quality' },
    items: {
      es: [
        'Docker',
        'Kubernetes',
        'OpenShift',
        'ArgoCD',
        'GitHub Actions',
        'CI/CD',
        'Git',
        'Jenkins',
        'Maven',
        'SonarQube',
        'Trivy',
        'JUnit 5',
        'JaCoCo',
        'Mockito',
        'Vault',
        'SFTP',
        'Cilantrum e2e',
        'JMeter',
        'Fortify',
        'Harbor',
        'GNU/Linux (LPIC-1)',
        'Bash',
      ],
      en: [
        'Docker',
        'Kubernetes',
        'OpenShift',
        'ArgoCD',
        'GitHub Actions',
        'CI/CD',
        'Git',
        'Jenkins',
        'Maven',
        'SonarQube',
        'Trivy',
        'JUnit 5',
        'JaCoCo',
        'Mockito',
        'Vault',
        'SFTP',
        'Cilantrum e2e',
        'JMeter',
        'Fortify',
        'Harbor',
        'GNU/Linux (LPIC-1)',
        'Bash',
      ],
    },
  },
  {
    label: { es: 'Integración (experiencia previa)', en: 'Integration (earlier experience)' },
    items: {
      es: ['MuleSoft Anypoint Platform', 'IBM Integration Bus'],
      en: ['MuleSoft Anypoint Platform', 'IBM Integration Bus'],
    },
  },
];
