describe('Commit 9 — Vite client (Red)', () => {
  it('has vite.config.js', async () => {
    const { existsSync } = await import('fs');
    const { join, dirname } = await import('path');
    const { fileURLToPath } = await import('url');
    const root = join(dirname(fileURLToPath(import.meta.url)), '../../client');
    expect(existsSync(join(root, 'vite.config.js'))).toBe(true);
  });
});
