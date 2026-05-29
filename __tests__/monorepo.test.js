import { existsSync, readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

describe('monorepo workspace', () => {
  it('declares server and client npm workspaces', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
    expect(pkg.workspaces).toEqual(expect.arrayContaining(['server', 'client']));
  });

  it('has shared eslint flat config at repository root', () => {
    expect(existsSync(join(root, 'eslint.config.js'))).toBe(true);
  });

  it('has editor and formatter standards', () => {
    expect(existsSync(join(root, '.editorconfig'))).toBe(true);
    expect(existsSync(join(root, '.prettierrc'))).toBe(true);
  });

  it('documents required environment variables', () => {
    expect(existsSync(join(root, '.env.example'))).toBe(true);
  });
});
