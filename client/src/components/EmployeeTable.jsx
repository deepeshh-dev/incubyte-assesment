import { useEffect, useMemo, useState } from 'react';
import { Input, Select, Space, Table } from 'antd';
import { useEmployees } from '../hooks/useEmployees.js';

const { Search } = Input;

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export default function EmployeeTable() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [country, setCountry] = useState();
  const [department, setDepartment] = useState();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, country, department]);

  const filters = useMemo(
    () => ({
      search: debouncedSearch || undefined,
      country,
      department,
      page,
      limit: pageSize,
    }),
    [debouncedSearch, country, department, page, pageSize],
  );

  const { data, isLoading, isFetching } = useEmployees(filters);

  const columns = [
    { title: 'Name', dataIndex: 'fullName', key: 'fullName', sorter: false },
    { title: 'Job title', dataIndex: 'jobTitle', key: 'jobTitle' },
    { title: 'Country', dataIndex: 'country', key: 'country', width: 100 },
    { title: 'Department', dataIndex: 'department', key: 'department' },
    {
      title: 'Salary',
      dataIndex: 'salary',
      key: 'salary',
      width: 120,
      render: (value) => currency.format(value),
    },
  ];

  return (
    <section className="employee-table">
      <Space wrap className="employee-table__filters">
        <Search
          allowClear
          placeholder="Search name, title, country…"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          style={{ width: 280 }}
        />
        <Select
          allowClear
          placeholder="Country"
          value={country}
          onChange={setCountry}
          style={{ width: 140 }}
          options={[
            { value: 'US', label: 'US' },
            { value: 'UK', label: 'UK' },
            { value: 'DE', label: 'DE' },
            { value: 'IN', label: 'IN' },
            { value: 'CA', label: 'CA' },
          ]}
        />
        <Select
          allowClear
          placeholder="Department"
          value={department}
          onChange={setDepartment}
          style={{ width: 180 }}
          options={[
            { value: 'Engineering', label: 'Engineering' },
            { value: 'Design', label: 'Design' },
            { value: 'Finance', label: 'Finance' },
            { value: 'Sales', label: 'Sales' },
            { value: 'Operations', label: 'Operations' },
          ]}
        />
      </Space>

      <Table
        rowKey="_id"
        columns={columns}
        dataSource={data?.items ?? []}
        loading={isLoading || isFetching}
        pagination={{
          current: page,
          pageSize,
          total: data?.total ?? 0,
          showSizeChanger: true,
          onChange: (nextPage, nextSize) => {
            setPage(nextPage);
            setPageSize(nextSize);
          },
        }}
      />
    </section>
  );
}
