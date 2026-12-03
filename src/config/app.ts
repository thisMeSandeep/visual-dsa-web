/** App-wide settings that aren't tied to one feature. */
export const app = {
  /** Code languages offered in the code panel (F-502), in tab order. */
  codeLanguages: ['pseudocode', 'javascript', 'python', 'java', 'cpp'],
  defaultCodeLanguage: 'pseudocode',
} as const;

export type CodeLanguage = (typeof app.codeLanguages)[number];
