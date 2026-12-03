import type { CodeLanguage } from '@/config';

/** Each language's name, for screen readers and anywhere there's room (Settings). */
export const CODE_LANGUAGE_LABELS: Record<CodeLanguage, string> = {
  pseudocode: 'Pseudocode',
  javascript: 'JavaScript',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
};

/** Short names for the code panel's tabs, where five must fit. */
export const CODE_LANGUAGE_SHORT_LABELS: Record<CodeLanguage, string> = {
  pseudocode: 'Pseudo',
  javascript: 'JS',
  python: 'Python',
  java: 'Java',
  cpp: 'C++',
};
