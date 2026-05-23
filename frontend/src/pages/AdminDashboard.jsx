import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  DollarSign, 
  ShoppingBag, 
  Users, 
  AlertTriangle, 
  Download, 
  FileSpreadsheet, 
  FileText 
} from 'lucide-react';
import StatsCard from '../components/StatsCard';
import { 
  SalesTrendChart, 
  CategoryPieChart, 
  PopularProductsChart 
} from '../components/ChartWrapper';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const res = await axios.get('/api/reports/analytics');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('[AdminDashboard] Fetch error:', err);
      setError('Failed to fetch dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const handleDownload = (endpoint, defaultFilename) => {
    // Direct link to download report streams
    const token = localStorage.getItem('accessToken');
    const url = `http://localhost:5000/api/reports/${endpoint}?token=${token}`;
    
    // Use token in query param or make authorization fetch
    axios({
      url: `/api/reports/${endpoint}`,
      method: 'GET',
      responseType: 'blob', // Important
    }).then((response) => {
      const href = URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = href;
      link.setAttribute('download', defaultFilename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(href);
    }).catch(err => {
      alert('Failed to download report.');
    });
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-bakery-500 border-t-transparent"></div>
        <p className="mt-2 text-xs font-semibold text-bakery-800 dark:text-bakery-200">Retrieving Enterprise Metrics...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-red-900 dark:border-red-950 dark:bg-red-950/20">
        <p>{error || 'An unexpected error occurred.'}</p>
        <button onClick={fetchAnalytics} className="mt-4 rounded-xl bg-red-650 px-4 py-2 text-xs text-white">
          Retry Sync
        </button>
      </div>
    );
  }

  const { summary, weeklySalesTrend, categoryDistribution, popularProducts, recentSales } = data;

  return (
    <div className="space-y-8">
      {/* Upper header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-extrabold tracking-tight text-bakery-950 dark:text-white">Admin Dashboard</h2>
          <p className="text-xs text-bakery-550 dark:text-bakery-400">
            Real-time business analytics for XM Bakeries at misekigoroye
          </p>
        </div>

        {/* Action button downloads */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleDownload('export/sales/excel', 'XM_Sales_Report.xlsx')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-bakery-200 bg-white px-3 py-2 text-xs font-semibold text-bakery-800 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/20 dark:text-bakery-200"
          >
            <FileSpreadsheet size={16} className="text-emerald-600" />
            <span> Sales's report</span>
          </button>
          <button
            onClick={() => handleDownload('export/inventory/excel', 'XM_Inventory_Report.xlsx')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-bakery-200 bg-white px-3 py-2 text-xs font-semibold text-bakery-800 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/20 dark:text-bakery-200"
          >
            <FileSpreadsheet size={16} className="text-blue-600" />
            <span> Inventory report</span>
          </button>
          <button
            onClick={() => handleDownload('export/sales/pdf', 'XM_Sales_Report.pdf')}
            className="inline-flex items-center gap-1.5 rounded-xl border border-bakery-200 bg-white px-3 py-2 text-xs font-semibold text-bakery-800 hover:bg-bakery-50 dark:border-bakery-900 dark:bg-bakery-950/20 dark:text-bakery-200"
          >
            <FileText size={16} className="text-rose-600" />
            <span>PDF Sales Summary</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatsCard
          title="Total Revenue"
          value={`${summary.totalRevenue.toLocaleString()} RWF`}
          icon={DollarSign}
          description="Gross earnings logged"
          trend="+12.4%"
          trendType="up"
        />
        <StatsCard
          title="Orders Placed"
          value={summary.totalOrders}
          icon={ShoppingBag}
          description="Transactions completed"
          trend="+8.2%"
          trendType="up"
        />
        <StatsCard
          title="Active Customers"
          value={summary.activeCustomers}
          icon={Users}
          description="Registered storefront buyers"
          trend="+3.1%"
          trendType="up"
        />
        <StatsCard
          title="Low Stock Items"
          value={summary.lowStockCount}
          icon={AlertTriangle}
          description="Requires restocking attention"
          trend={summary.lowStockCount > 0 ? "Action Required" : "Satisfactory"}
          trendType={summary.lowStockCount > 0 ? "down" : "up"}
        />
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Weekly Trend */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold text-bakery-900 dark:text-white">Revenue Trend (Last 7 Days)</h3>
          <SalesTrendChart data={weeklySalesTrend} />
        </div>

        {/* Category Share */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07]">
          <h3 className="mb-4 text-sm font-bold text-bakery-900 dark:text-white">Product Share by Category</h3>
          <CategoryPieChart data={categoryDistribution} />
        </div>
      </div>

      {/* Analytics lower level grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Popular products list */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] lg:col-span-1">
          <h3 className="mb-4 text-sm font-bold text-bakery-900 dark:text-white">Top 5 Selling Products</h3>
          <PopularProductsChart data={popularProducts} />
        </div>

        {/* Recent sales table */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-[#ebdcd0]/60 dark:border-bakery-900 dark:bg-[#120a07] lg:col-span-2">
          <h3 className="mb-4 text-sm font-bold text-bakery-900 dark:text-white">Recent Transactions</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-bakery-100 text-bakery-550 dark:border-bakery-900 dark:text-bakery-400">
                  <th className="pb-3 font-semibold">Sales ID</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Method</th>
                  <th className="pb-3 font-semibold text-right">Amount</th>
                  <th className="pb-3 font-semibold text-right">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-bakery-50 dark:divide-bakery-950/20">
                {recentSales.map((sale) => (
                  <tr key={sale.id} className="text-bakery-900 dark:text-bakery-200">
                    <td className="py-3 font-medium">#LOG-{sale.id}</td>
                    <td className="py-3">{sale.order?.customer?.username || 'POS Register'}</td>
                    <td className="py-3">{sale.paymentMethod}</td>
                    <td className="py-3 text-right font-semibold">{parseFloat(sale.amount).toLocaleString()} RWF</td>
                    <td className="py-3 text-right text-bakery-450">
                      {new Date(sale.transactionDate).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
                {recentSales.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-4 text-center text-bakery-500">
                      No payments  recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
