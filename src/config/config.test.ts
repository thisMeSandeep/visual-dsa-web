import { describe, it, expect } from 'vitest';
import { config } from '.';

describe('config', () => {
  it('is frozen so values cannot be changed at runtime', () => {
    expect(Object.isFrozen(config)).toBe(true);
  });

  it('offers the default code language', () => {
    expect(config.app.codeLanguages).toContain(config.app.defaultCodeLanguage);
  });

  it('offers every default setting among its choices', () => {
    const { defaults, themes, accents, reducedMotion } = config.settings;
    expect(themes).toContain(defaults.theme);
    expect(accents).toContain(defaults.accent);
    expect(reducedMotion).toContain(defaults.reducedMotion);
    expect(config.player.speeds).toContain(config.player.defaultSpeed);
  });
});
