/** Every page the site generates (relative to the /portfolio/ base). */
export const routes = [
  '',
  'projects/',
  'projects/flowforge/',
  'projects/stratadb/',
  'projects/pulsestream/',
  'about/',
  'writing/',
] as const;

export const viewports = [360, 390, 768, 1024, 1440] as const;
export const themes = ['dark', 'light'] as const;
