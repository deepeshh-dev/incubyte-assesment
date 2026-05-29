/**
 * Red-phase placeholder — Commit 4 services land in the next phase.
 */

describe('Commit 4 — business services (Red)', () => {
  it('exports employeeService from services/employeeService.js', async () => {
    const mod = await import('../src/services/employeeService.js');
    expect(mod.employeeService).toBeDefined();
  });
});
