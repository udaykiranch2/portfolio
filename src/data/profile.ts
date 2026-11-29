/**
 * Verified personal details. Single source for the homepage, about page,
 * footer and structured data.
 *
 * Personal details come from the resume and the prior portfolio.
 * Professional highlights draw on the owner's work and contribution history.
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
    'At Mindstack Solutions, I build the React application and backend services for a multi-tenant hospital information system used by healthcare facilities in the UAE.',
  focus:
    'My independent projects explore durable workflows, storage engines and stream processing.',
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
      'I build end-to-end features for a multi-tenant hospital platform used by healthcare facilities in the UAE. I work across the React app and Java/Spring Boot services for patient intake, clinical documentation and billing.',
    highlights: [
      'Built a reversible Kafka workflow for merging duplicate patient records across appointments, clinical records, billing and insurance, with results tracked for each service.',
      'Built real-time edit handoffs for consultation notes using Server-Sent Events. Server-side edit leases reject stale autosaves from the previous editor.',
      'Built a self-service WhatsApp booking channel connected to hospital scheduling. Patients can check live availability, confirm appointments and view their visit history directly in chat.',
      'Built a two-stage patient registration flow across the React receptionist app and Spring Boot services. Staff can check for duplicates, book with a provisional record and finish registration before check-in.',
      'Connected clinical follow-up queues to appointment booking, cancellation and completion so staff can see which patients still need outreach or another visit.',
      'Built configurable registration consent with an auditable status history, and added data-driven PDFs for consultation notes and specialty forms.',
      'Integrated speech-to-text and LLM drafting so clinicians can turn consultation recordings into structured notes they can review and edit in the electronic medical record.',
      'Extended authentication and access controls with OTP sign-in for patients with multiple profiles, JWT session handling and role-based permissions. Added audit logging across backend services.',
      'Reworked revenue reporting so dashboard totals and trends reconcile across partial payments and payer allocations. Added local-time reporting windows and regression tests for rounding and payment allocation.',
      'Added health checks across services and built a FastAPI status endpoint that brings service availability, tenant database health and deployed build versions into one view for troubleshooting.',
    ],
    stack: [
      'Java',
      'Spring Boot',
      'Spring Data JPA',
      'Spring Security',
      'Kafka',
      'PostgreSQL',
      'MySQL',
      'FastAPI',
      'React',
      'TypeScript',
      'Redux Toolkit',
      'Docker',
    ],
  },
];

/** Highlights shown on the homepage; the full list lives on /about/. */
export const homepageHighlightCount = 3;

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
    { area: 'Languages', items: ['Java', 'TypeScript', 'JavaScript', 'SQL', 'Python'] },
    {
      area: 'Backend',
      items: ['Spring Boot', 'Spring Data JPA', 'Spring Security', 'FastAPI', 'REST API design'],
    },
    { area: 'Service integration', items: ['Kafka', 'Server-Sent Events', 'Microservices', 'Service health checks'] },
    { area: 'Data', items: ['PostgreSQL', 'MySQL', 'Relational modelling', 'JPQL / native SQL'] },
    { area: 'Security', items: ['JWT with token rotation', 'OTP multi-factor auth', 'Role-based access control'] },
    { area: 'Frontend', items: ['React', 'Redux Toolkit', 'Material UI'] },
    { area: 'Delivery', items: ['Docker', 'CI/CD pipelines', 'Git', 'JUnit', 'Swagger / OpenAPI'] },
  ],
  learning: [
    { area: 'Distributed systems', items: ['Transactional outbox', 'Leases and fencing', 'Idempotency'] },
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
