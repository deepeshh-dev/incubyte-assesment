import { Employee } from '../src/models/Employee.js';

const REQUIRED_FIELDS = ['fullName', 'jobTitle', 'country', 'salary', 'department'];

describe('Employee model', () => {
  it('defines required roster fields', () => {
    for (const field of REQUIRED_FIELDS) {
      expect(Employee.schema.paths[field]).toBeDefined();
    }
  });

  it('enforces required fields and salary minimum', () => {
    const error = new Employee({}).validateSync();

    expect(error).toBeDefined();
    for (const field of REQUIRED_FIELDS) {
      expect(error.errors[field]).toBeDefined();
    }
  });

  it('rejects negative salaries', () => {
    const error = new Employee({
      fullName: 'Jane Doe',
      jobTitle: 'Engineer',
      country: 'US',
      salary: -1,
      department: 'Engineering',
    }).validateSync();

    expect(error.errors.salary).toBeDefined();
  });

  it('registers indexes for roster filtering and analytics', () => {
    const indexedFields = Employee.schema.indexes().map(([spec]) => Object.keys(spec).sort().join(','));

    expect(indexedFields).toEqual(
      expect.arrayContaining([
        'country,department',
        'country,jobTitle',
        'department',
        'fullName',
        'salary',
      ]),
    );

    const fullNameIndex = Employee.schema.indexes().find(([spec]) => 'fullName' in spec);
    expect(fullNameIndex?.[1]?.collation).toMatchObject({ locale: 'en', strength: 2 });
  });
});
