import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const clientRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

/**
 * Red-phase placeholder — Vite + React land in Commit 9.
 */
describe('Commit 9 — Vite client shell (Red)', () => {
  it('has vite.config.js', () => {
    expect(existsSync(join(clientRoot, 'vite.config.js'))).toBe(true);
  });

  it('has src/main.jsx entry', () => {
    expect(existsSync(join(clientRoot, 'src', 'main.jsx'))).toBe(true);
  });
});
