describe('Commit 8 — seed script (Red)', () => {
  it('exports runSeed from scripts/seed.js', async () => {
    const mod = await import('../scripts/seed.js');
    expect(typeof mod.runSeed).toBe('function');
  });
});
