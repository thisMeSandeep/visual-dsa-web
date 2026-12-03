// Runs before every test file (vitest.config.ts → setupFiles).
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// Unmount whatever a test rendered, so the next test starts with an empty document.
afterEach(() => cleanup());
