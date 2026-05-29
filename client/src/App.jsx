import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider, theme } from 'antd';
import EmployeeTable from './components/EmployeeTable.jsx';
import './App.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ConfigProvider theme={{ algorithm: theme.darkAlgorithm }}>
        <div className="app">
          <header className="app__header">
            <h1>Enterprise Salary Management</h1>
            <p>HR roster &amp; salary analytics</p>
          </header>
          <main className="app__main">
            <EmployeeTable />
          </main>
        </div>
      </ConfigProvider>
    </QueryClientProvider>
  );
}
