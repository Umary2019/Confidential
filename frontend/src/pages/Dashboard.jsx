import { useEffect, useState } from 'react';
import Layout from '../components/Layout';
import StatCard from '../components/StatCard';
import Table from '../components/Table';
import { reportsAPI, transactionsAPI } from '../services/api';
import { formatCurrency, formatNumber } from '../utils/formatUtils';
import { formatDateTime } from '../utils/dateUtils';
import { DollarSign, ShoppingCart, Package, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [summaryRes, transactionsRes, trendsRes] = await Promise.all([
        reportsAPI.getSummary(),
        transactionsAPI.getAll({ limit: 10 }),
        reportsAPI.getTrends({ days: 7 })
      ]);

      setSummary(summaryRes.data.summary);
      setRecentTransactions(transactionsRes.data.transactions);
      setTrends(trendsRes.data.trends);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Transaction #',
      accessor: 'transactionNumber',
    },
    {
      header: 'Date',
      render: (row) => formatDateTime(row.date),
    },
    {
      header: 'Services',
      render: (row) => formatNumber(row.items.length),
    },
    {
      header: 'Payment',
      render: (row) => row.paymentMethod.toUpperCase(),
    },
    {
      header: 'Total',
      render: (row) => formatCurrency(row.total),
    },
    {
      header: 'Staff',
      render: (row) => row.createdBy?.name || 'N/A',
    },
  ];

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="spinner"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Page Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's your business overview</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Today's Revenue"
            value={formatCurrency(summary?.todayRevenue || 0)}
            icon={DollarSign}
            color="success"
          />
          <StatCard
            title="Monthly Revenue"
            value={formatCurrency(summary?.monthlyRevenue || 0)}
            icon={TrendingUp}
            color="primary"
          />
          <StatCard
            title="Total Transactions"
            value={formatNumber(summary?.totalTransactions || 0)}
            icon={ShoppingCart}
            color="info"
          />
          <StatCard
            title="Total Services"
            value={formatNumber(summary?.totalServices || 0)}
            icon={Package}
            color="warning"
          />
        </div>

        {/* Revenue Trend Chart */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue Trend (Last 7 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Top Services */}
        {summary?.topServices && summary.topServices.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Services</h2>
            <div className="space-y-3">
              {summary.topServices.slice(0, 5).map((service, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600 font-semibold">
                      {index + 1}
                    </div>
                    <span className="font-medium text-gray-900">{service.name}</span>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {formatCurrency(service.revenue)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {service.count} times
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Transactions */}
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Transactions</h2>
          <Table
            columns={columns}
            data={recentTransactions}
            emptyMessage="No transactions yet"
          />
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
