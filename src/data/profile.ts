/**
 * Verified personal details. Single source for the homepage, about page,
 * footer and structured data.
 *
 * Source of truth: resume "Full Stack Resume.pdf" (July 2026) and the
 * previous portfolio configuration. Do not add anything that is not on
 * one of those, or that has not been confirmed by the owner.
 */

export interface Link {
  label: string;
  href: string;
  /** Short handle shown next to the label, e.g. "udaykiranch2". */
  handle?: string;
}

export interface Role {
  company: string;
  title: string;
  location: string;
  /** ISO year-month, used for <time> and ordering. */
  start: string;
  /** ISO year-month, or null for a current role. */
  end: string | null;
  summary: string;
  highlights: string[];
  stack: string[];
}

export interface Education {
  degree: string;
  institution: string;
  start: string;
  end: string;
}

export const profile = {
  name: 'Uday Kiran Challapalli',
  shortName: 'Uday Kiran',
  wordmark: 'uk.',
  role: 'Software Engineer',
  location: 'Bengaluru, India',
  statement: 'Building reliable software and distributed systems.',
  intro:
    'I’m a software engineer in Bengaluru. For the past two years I’ve built a hospital information system with Java, Spring Boot and React — REST APIs, authentication, clinical records and billing workflows used by healthcare facilities in the UAE.',
  focus:
    'I’m now going deeper into backend and distributed systems: durable execution, storage engines and stream processing. This site documents that work honestly — what is planned, what is built, and what has been measured.',
  email: 'udaykiran.chal2@gmail.com',
  /**
   * Public resume. Intentionally null: the current PDF contains a phone
   * number. Set to a base-relative path (e.g. "resume.pdf" placed in
   * /public) or an absolute URL to show the Resume link everywhere.
   */
  resumeUrl: null as string | null,
  links: {
    github: {
      label: 'GitHub',
      href: 'https://github.com/udaykiranch2',
      handle: 'udaykiranch2',
    },
    linkedin: {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/uday-kiran-2173a8288/',
      handle: 'uday-kiran-2173a8288',
    },
    x: {
      label: 'X',
      href: 'https://x.com/Udaykir99608813',
      handle: 'Udaykir99608813',
    },
  } satisfies Record<string, Link>,
} as const;

export const experience: Role[] = [
  {
    company: 'Mindstack Solutions Pvt Ltd',
    title: 'Full Stack Developer',
    location: 'Bengaluru, India',
    start: '2024-07',
    end: null,
    summary:
      'Hospital Information System that digitises clinical workflows — patient registration, appointments, EMR, triage, billing and insurance — deployed across multiple healthcare facilities in the UAE.',
    highlights: [
      'Developed and maintained REST APIs for sensitive healthcare data across microservices for user management, patient records, appointments, billing and notifications, with request validation, error handling and role-based access control.',
      'Implemented JWT authentication with access/refresh token rotation, OTP-based multi-factor authentication, and role- and menu-level permission checks enforced on both frontend and backend.',
      'Built an AI-assisted consultation note feature: doctor–patient conversations are transcribed and turned into structured clinical notes through an LLM API integrated into the backend, surfaced directly in the EMR form.',
      'Built the EMR module — vitals, pain assessment, fall-risk scoring, medication reconciliation and allergy recording — with PDF report generation configurable per hospital.',
      'Designed relational data models and wrote JPQL and native SQL for reporting, aggregation and filtering endpoints across services.',
      'Contributed to insurance and billing workflows: eligibility checks, prior-authorisation requests, the order-to-invoice lifecycle, and copay and coverage configuration.',
      'Added centralised exception handling and audit logging across backend services to improve error traceability and support compliance requirements.',
      'Built reusable React components for clinical dashboards, ICD-10 diagnosis search with autocomplete, time-series patient health trackers and data-entry forms.',
      'Containerised services with Docker; builds and deployments ran through Bitbucket pipelines across dev and UAT environments.',
    ],
    stack: [
      'Java',
      'Spring Boot',
      'Spring Data JPA',
      'Spring Security',
      'PostgreSQL',
      'MySQL',
      'React',
      'TypeScript',
      'Redux',
      'Docker',
    ],
  },
];

/** Highlights shown on the homepage; the full list lives on /about/. */
export const homepageHighlightCount = 4;

export const education: Education[] = [
  {
    degree: 'B.Tech, Electronics and Communication Engineering',
    institution: 'Sri Venkateswara College of Engineering, Tirupati',
    start: '2020',
    end: '2024',
  },
];

/**
 * Strengths are split by evidence. "Demonstrated" means used in
 * professional work (see experience above). "Learning" means being
 * studied or applied in personal projects — not yet proven in production.
 */
export const strengths = {
  demonstrated: [
    { area: 'Languages', items: ['Java', 'TypeScript', 'JavaScript', 'SQL'] },
    {
      area: 'Backend',
      items: ['Spring Boot', 'Spring Data JPA', 'Spring Security', 'REST API design', 'Microservices'],
    },
    { area: 'Data', items: ['PostgreSQL', 'MySQL', 'Relational modelling', 'JPQL / native SQL'] },
    { area: 'Security', items: ['JWT with token rotation', 'OTP multi-factor auth', 'Role-based access control'] },
    { area: 'Frontend', items: ['React', 'Redux', 'Material UI'] },
    { area: 'Delivery', items: ['Docker', 'CI/CD pipelines', 'Git', 'JUnit', 'Swagger / OpenAPI'] },
  ],
  learning: [
    { area: 'Distributed systems', items: ['Kafka', 'Transactional outbox', 'Leases and fencing', 'Idempotency'] },
    { area: 'Storage internals', items: ['Write-ahead logging', 'LSM trees', 'Java NIO', 'Raft (stretch)'] },
    { area: 'Stream processing', items: ['Apache Flink', 'Event time and watermarks', 'ClickHouse'] },
    { area: 'Performance', items: ['JVM profiling (JFR)', 'JMH', 'k6', 'OpenTelemetry', 'Prometheus'] },
  ],
} as const;

/** Format "2024-07" → "Jul 2024". */
export function formatMonth(value: string): string {
  const [year, month] = value.split('-');
  if (!month) return year ?? value;
  const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${names[Number(month) - 1]} ${year}`;
}
