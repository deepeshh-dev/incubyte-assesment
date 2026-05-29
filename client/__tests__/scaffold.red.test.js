import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const clientRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('Commit 11 — employee form modal (Red)', () => {
  it('has EmployeeFormModal component', () => {
    expect(existsSync(join(clientRoot, 'src', 'components', 'EmployeeFormModal.jsx'))).toBe(true);
  });
});
