/**
 * Red-phase placeholders — Commit 3+ implementations land in later phases.
 */

describe('Commit 3 — repository adapters (Red)', () => {
  it('exports employeeRepository adapter', async () => {
    const mod = await import('../src/repositories/employeeRepository.js');
    expect(mod.employeeRepository).toBeDefined();
  });
});
