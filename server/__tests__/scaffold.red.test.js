describe('Commit 7 — insights API routes (Red)', () => {
  it('exports insights routes', async () => {
    const mod = await import('../src/routes/insights.js');
    expect(mod.default).toBeDefined();
  });
});
