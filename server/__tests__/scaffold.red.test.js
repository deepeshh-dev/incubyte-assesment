/**
 * Red-phase placeholder — Commit 5 controllers land in the next phase.
 */

describe('Commit 5 — Express controllers (Red)', () => {
  it('exports employeeController from controllers/employeeController.js', async () => {
    const mod = await import('../src/controllers/employeeController.js');
    expect(mod.employeeController).toBeDefined();
  });
});
