import { existsSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const clientRoot = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('Commit 10 — employee table (Red)', () => {
  it('has EmployeeTable component', () => {
    expect(existsSync(join(clientRoot, 'src', 'components', 'EmployeeTable.jsx'))).toBe(true);
  });
});
