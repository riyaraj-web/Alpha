'use client';

import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader, CardBody } from '@/components/Card';
import { Table } from '@/components/Table';
import { Modal } from '@/components/Modal';
import { Button } from '@/components/Button';
import { api, APIError } from '@/lib/api';
import { formatCurrency, formatDate, formatDateTime, getStatusColor, cn } from '@/lib/utils';
import type {
  Transaction,
  TransactionFilters,
  CategoryAnalytics,
  MonthlyAnalytics,
  CoinBalance,
} from '@/types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';
import styles from './page.module.css';

const COLORS = [
  '#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c',
  '#ca8a04', '#16a34a', '#0891b2', '#4f46e5', '#9333ea'
];

const CATEGORIES = [
  'groceries', 'dining', 'transport', 'shopping', 'utilities',
  'entertainment', 'healthcare', 'education', 'travel', 'other'
];

const STATUSES = ['completed', 'pending', 'failed'];

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [coinBalance, setCoinBalance] = useState<CoinBalance | null>(null);
  const [categoryData, setCategoryData] = useState<CategoryAnalytics[]>([]);
  const [monthlyData, setMonthlyData] = useState<MonthlyAnalytics[]>([]);

  // Filters
  const [filters, setFilters] = useState<TransactionFilters>({
    page: 1,
    limit: 50,
    sort_by: 'transaction_date',
    sort_order: 'desc',
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch transactions
  const fetchTransactions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const queryFilters = {
        ...filters,
        merchant: debouncedSearch || undefined,
      };
      
      const response = await api.getTransactions(queryFilters);
      setTransactions(response.data);
      setTotal(response.total);
      setPage(response.page);
      setPages(response.pages);
    } catch (err) {
      setError(err instanceof APIError ? err.message : 'Failed to load transactions');
    } finally {
      setIsLoading(false);
    }
  }, [filters, debouncedSearch]);

  // Fetch coin balance
  const fetchCoinBalance = useCallback(async () => {
    try {
      const balance = await api.getCoinBalance();
      setCoinBalance(balance);
    } catch (err) {
      console.error('Failed to load coin balance:', err);
    }
  }, []);

  // Fetch analytics
  const fetchAnalytics = useCallback(async () => {
    try {
      const [category, monthly] = await Promise.all([
        api.getCategoryAnalytics({ status: filters.status }),
        api.getMonthlyAnalytics({ category: filters.category }),
      ]);
      setCategoryData(category);
      setMonthlyData(monthly);
    } catch (err) {
      console.error('Failed to load analytics:', err);
    }
  }, [filters.status, filters.category]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  useEffect(() => {
    fetchCoinBalance();
    fetchAnalytics();
  }, [fetchCoinBalance, fetchAnalytics]);

  const handleSort = (key: string) => {
    setFilters((prev) => ({
      ...prev,
      sort_by: key as any,
      sort_order: prev.sort_by === key && prev.sort_order === 'asc' ? 'desc' : 'asc',
      page: 1,
    }));
  };

  const handleFilterChange = (key: keyof TransactionFilters, value: any) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === '' ? undefined : value,
      page: 1,
    }));
  };

  const clearFilters = () => {
    setFilters({
      page: 1,
      limit: 50,
      sort_by: 'transaction_date',
      sort_order: 'desc',
    });
    setSearchTerm('');
  };

  const handleCategoryClick = (category: string) => {
    setFilters((prev) => ({
      ...prev,
      category: prev.category === category ? undefined : category,
      page: 1,
    }));
  };

  const handleMonthClick = (month: string) => {
    // Convert YYYY-MM to date range
    const [year, monthNum] = month.split('-');
    const startDate = new Date(parseInt(year), parseInt(monthNum) - 1, 1);
    const endDate = new Date(parseInt(year), parseInt(monthNum), 0, 23, 59, 59);
    
    setFilters((prev) => ({
      ...prev,
      start_date: startDate.toISOString(),
      end_date: endDate.toISOString(),
      page: 1,
    }));
  };

  const columns = [
    {
      key: 'merchant',
      label: 'Merchant',
      width: '25%',
      render: (value: string, row: Transaction) => (
        <div>
          <div style={{ fontWeight: 500 }}>{value}</div>
          <div style={{ fontSize: '0.875rem', color: 'var(--color-neutral-600)' }}>
            {row.category}
          </div>
        </div>
      ),
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      width: '15%',
      render: (value: number) => (
        <span style={{ fontWeight: 600 }}>{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      width: '15%',
      render: (value: string) => (
        <span
          className={styles.statusBadge}
          style={{ backgroundColor: getStatusColor(value) }}
        >
          {value}
        </span>
      ),
    },
    {
      key: 'transaction_date',
      label: 'Date',
      sortable: true,
      width: '20%',
      render: (value: string) => formatDateTime(value),
    },
  ];

  const activeFiltersCount = Object.entries(filters).filter(
    ([key, value]) =>
      value !== undefined &&
      value !== '' &&
      !['page', 'limit', 'sort_by', 'sort_order'].includes(key)
  ).length + (searchTerm ? 1 : 0);

  return (
    <div className={styles.dashboard}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <div>
            <h1 className={styles.title}>CoinPay Dashboard</h1>
            <p className={styles.subtitle}>Track your transactions and rewards</p>
          </div>
          <div className={styles.coinBalance}>
            <div className={styles.coinIcon}>🪙</div>
            <div>
              <div className={styles.coinLabel}>Coin Balance</div>
              <div className={styles.coinAmount}>
                {coinBalance ? coinBalance.current_balance.toLocaleString() : '...'} coins
              </div>
            </div>
            <Button
              variant="primary"
              size="medium"
              onClick={() => (window.location.href = '/rewards')}
            >
              Redeem
            </Button>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Analytics Section */}
        <section className={styles.analytics}>
          <div className={styles.chartGrid}>
            {/* Category Chart */}
            <Card>
              <CardHeader title="Spending by Category" />
              <CardBody>
                {categoryData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={categoryData}
                        dataKey="total_amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        label={(entry) => `${entry.category} (${entry.percentage.toFixed(1)}%)`}
                        onClick={(data) => handleCategoryClick(data.category)}
                        style={{ cursor: 'pointer' }}
                      >
                        {categoryData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={COLORS[index % COLORS.length]}
                            opacity={filters.category === entry.category ? 1 : 0.7}
                          />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className={styles.emptyChart}>No data available</div>
                )}
              </CardBody>
            </Card>

            {/* Monthly Trend */}
            <Card>
              <CardHeader title="Monthly Spending Trend" />
              <CardBody>
                {monthlyData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                      <Tooltip formatter={(value: number) => formatCurrency(value)} />
                      <Line
                        type="monotone"
                        dataKey="total_amount"
                        stroke="#2563eb"
                        strokeWidth={2}
                        dot={{ r: 4, cursor: 'pointer' }}
                        activeDot={(props: any) => {
                          const { cx, cy, fill, payload } = props;
                          return (
                            <circle
                              cx={cx}
                              cy={cy}
                              r={6}
                              fill={fill ?? '#2563eb'}
                              style={{ cursor: 'pointer' }}
                              onClick={() => handleMonthClick(payload.month)}
                            />
                          );
                        }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className={styles.emptyChart}>No data available</div>
                )}
              </CardBody>
            </Card>
          </div>
        </section>

        {/* Transactions Section */}
        <section className={styles.transactions}>
          <Card noPadding>
            <div className={styles.tableHeader}>
              <div className={styles.tableHeaderTop}>
                <h2>Transactions</h2>
                <div className={styles.tableMeta}>
                  {activeFiltersCount > 0 && (
                    <span className={styles.filterCount}>
                      {activeFiltersCount} filter{activeFiltersCount !== 1 ? 's' : ''} active
                    </span>
                  )}
                  <span>{total.toLocaleString()} total</span>
                </div>
              </div>

              {/* Filters */}
              <div className={styles.filters}>
                <div className={styles.searchBar}>
                  <input
                    type="text"
                    placeholder="Search merchant..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>

                <select
                  value={filters.category || ''}
                  onChange={(e) => handleFilterChange('category', e.target.value)}
                  className={styles.select}
                >
                  <option value="">All Categories</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  value={filters.status || ''}
                  onChange={(e) => handleFilterChange('status', e.target.value)}
                  className={styles.select}
                >
                  <option value="">All Status</option>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {activeFiltersCount > 0 && (
                  <Button variant="ghost" size="small" onClick={clearFilters}>
                    Clear
                  </Button>
                )}
              </div>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <Table
              data={transactions}
              columns={columns}
              onRowClick={setSelectedTransaction}
              isLoading={isLoading}
              emptyMessage="No transactions found"
              sortBy={filters.sort_by}
              sortOrder={filters.sort_order}
              onSort={handleSort}
            />

            {/* Pagination */}
            {pages > 1 && (
              <div className={styles.pagination}>
                <Button
                  variant="outline"
                  size="small"
                  disabled={page === 1}
                  onClick={() => handleFilterChange('page', page - 1)}
                >
                  Previous
                </Button>
                <span className={styles.pageInfo}>
                  Page {page} of {pages}
                </span>
                <Button
                  variant="outline"
                  size="small"
                  disabled={page === pages}
                  onClick={() => handleFilterChange('page', page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </Card>
        </section>
      </main>

      {/* Transaction Detail Modal */}
      {selectedTransaction && (
        <Modal
          isOpen={!!selectedTransaction}
          onClose={() => setSelectedTransaction(null)}
          title="Transaction Details"
          size="medium"
        >
          <div className={styles.transactionDetail}>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Transaction ID</span>
              <span className={styles.detailValue}>{selectedTransaction.id}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Merchant</span>
              <span className={styles.detailValue}>{selectedTransaction.merchant}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Amount</span>
              <span className={styles.detailValue} style={{ fontWeight: 600, fontSize: '1.25rem' }}>
                {formatCurrency(selectedTransaction.amount)}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Category</span>
              <span className={styles.detailValue}>{selectedTransaction.category}</span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Status</span>
              <span
                className={styles.statusBadge}
                style={{ backgroundColor: getStatusColor(selectedTransaction.status) }}
              >
                {selectedTransaction.status}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Date</span>
              <span className={styles.detailValue}>
                {formatDateTime(selectedTransaction.transaction_date)}
              </span>
            </div>
            <div className={styles.detailRow}>
              <span className={styles.detailLabel}>Coins Earned</span>
              <span className={styles.detailValue}>
                {selectedTransaction.status === 'completed'
                  ? `${Math.floor(selectedTransaction.amount / 100)} coins`
                  : '0 coins (not completed)'}
              </span>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
