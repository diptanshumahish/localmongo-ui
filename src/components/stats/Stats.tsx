import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api } from '../../services/api-generated';

interface StatsProps {
  db: string;
  collection: string;
}

interface CollectionStats {
  documentCount: number;
  storageSize: number;
  indexSize: number;
}

export const Stats = ({ db, collection }: StatsProps) => {
  const [stats, setStats] = useState<CollectionStats>({
    documentCount: 0,
    storageSize: 0,
    indexSize: 0,
  });
  const [fieldDistribution, setFieldDistribution] = useState<Array<{ name: string; value: number }>>([]);

  useEffect(() => {
    if (!db || !collection) return;

    const loadStats = async () => {
      try {
        const result = await api.find(db, collection, { filter: {}, limit: 1000 });
        const count = result.count;
        
        const fieldCounts: Record<string, number> = {};
        result.documents.forEach((doc) => {
          Object.keys(doc).forEach((key) => {
            fieldCounts[key] = (fieldCounts[key] || 0) + 1;
          });
        });

        const distribution = Object.entries(fieldCounts)
          .map(([name, value]) => ({ name, value }))
          .sort((a, b) => b.value - a.value)
          .slice(0, 10);

        setStats({
          documentCount: count,
          storageSize: count * 1024,
          indexSize: count * 128,
        });
        setFieldDistribution(distribution);
      } catch (err) {
        console.error('Failed to load stats:', err);
      }
    };

    loadStats();
  }, [db, collection]);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  const chartData = [
    { name: 'Documents', value: stats.documentCount },
    { name: 'Storage (KB)', value: Math.round(stats.storageSize / 1024) },
    { name: 'Indexes (KB)', value: Math.round(stats.indexSize / 1024) },
  ];

  return (
    <div className="p-6 h-full overflow-auto">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-4 mb-6">
        <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm transition-all hover:shadow-md hover:border-gray-200 dark:hover:border-[#3a3d45]">
          <h3 className="m-0 mb-2 text-[11px] font-semibold uppercase text-gray-600 dark:text-gray-400 tracking-wide">Document Count</h3>
          <div className="text-[28px] font-bold text-[#0066ff] tracking-tight">{stats.documentCount.toLocaleString()}</div>
        </div>
        <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm transition-all hover:shadow-md hover:border-gray-200 dark:hover:border-[#3a3d45]">
          <h3 className="m-0 mb-2 text-[11px] font-semibold uppercase text-gray-600 dark:text-gray-400 tracking-wide">Storage Size</h3>
          <div className="text-[28px] font-bold text-[#0066ff] tracking-tight">{(stats.storageSize / 1024).toFixed(2)} KB</div>
        </div>
        <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm transition-all hover:shadow-md hover:border-gray-200 dark:hover:border-[#3a3d45]">
          <h3 className="m-0 mb-2 text-[11px] font-semibold uppercase text-gray-600 dark:text-gray-400 tracking-wide">Index Size</h3>
          <div className="text-[28px] font-bold text-[#0066ff] tracking-tight">{(stats.indexSize / 1024).toFixed(2)} KB</div>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(400px,1fr))] gap-4">
        <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm transition-all hover:shadow-md">
          <h3 className="m-0 mb-4 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Collection Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e1e4e8" className="dark:stroke-[#2a2d35]" />
              <XAxis dataKey="name" stroke="#5a5f6d" className="dark:stroke-gray-500" />
              <YAxis stroke="#5a5f6d" className="dark:stroke-gray-500" />
              <Tooltip />
              <Bar dataKey="value" fill="#007acc" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {fieldDistribution.length > 0 && (
          <div className="bg-white dark:bg-[#1a1d23] border border-gray-200 dark:border-[#2a2d35] rounded-lg p-6 shadow-sm transition-all hover:shadow-md">
            <h3 className="m-0 mb-4 text-[13px] font-semibold text-gray-900 dark:text-white tracking-tight">Field Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={fieldDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${((percent || 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {fieldDistribution.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};
