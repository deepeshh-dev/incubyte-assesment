import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '../data');

const COUNTRIES = ['US', 'UK', 'DE', 'IN', 'CA', 'AU', 'FR', 'SG', 'JP', 'BR'];
const DEPARTMENTS = [
  'Engineering',
  'Design',
  'Product',
  'Sales',
  'Marketing',
  'Finance',
  'HR',
  'Operations',
  'Support',
  'Legal',
];
const JOB_TITLES = [
  'Engineer',
  'Senior Engineer',
  'Staff Engineer',
  'Designer',
  'Product Manager',
  'Analyst',
  'Manager',
  'Director',
  'Specialist',
  'Consultant',
];

/** @param {string} file */
function loadNames(file) {
  return readFileSync(join(dataDir, file), 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

let cachedNames;

export function loadNameLists() {
  if (!cachedNames) {
    cachedNames = {
      firstNames: loadNames('first_names.txt'),
      lastNames: loadNames('last_names.txt'),
    };
  }
  return cachedNames;
}

/** @param {number} index @param {{ firstNames: string[]; lastNames: string[] }} names */
export function buildEmployee(index, names) {
  const first = names.firstNames[index % names.firstNames.length];
  const last = names.lastNames[Math.floor(index / names.firstNames.length) % names.lastNames.length];
  const country = COUNTRIES[index % COUNTRIES.length];
  const department = DEPARTMENTS[index % DEPARTMENTS.length];
  const jobTitle = JOB_TITLES[index % JOB_TITLES.length];
  const salary = 35_000 + (index % 165) * 1_000;

  return {
    fullName: `${first} ${last}`,
    jobTitle,
    country,
    salary,
    department,
  };
}

/**
 * @param {number} start
 * @param {number} size
 */
export function buildEmployeeBatch(start, size) {
  const names = loadNameLists();
  return Array.from({ length: size }, (_, offset) => buildEmployee(start + offset, names));
}
