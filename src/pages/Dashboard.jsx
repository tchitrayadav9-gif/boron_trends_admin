import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../utils/api';
import KPICard from '../components/KPICard';
import { 
  ShoppingBag, 
  Clock, 
  TrendingUp, 
  Users, 
  Shirt, 
  AlertTriangle, 
  CheckCircle2, 
  Plus, 
  Settings, 
  Check, 
  X,
  Eye,
  LayoutDashboard
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

const Dashboard = () => {
  const navigate = useNavigate();
  const [summary, setSummary] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [lowStockList, setLowStockList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  const fetchData = async () => {
    try {
      const [sumRes, ordersRes, lowStockRes] = await Promise.all([
        api.get('/dashboard/summary'),
        api.get('/dashboard/recent-orders'),
        api.get('/dashboard/low-stock')
      ]);
      setSummary(sumRes.data);
      setRecentOrders(ordersRes.data);
      setLowStockList(lowStockRes.data);
    } catch (error) {
      console.error('Error fetching dashboard details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAcceptOrder = async (orderId, orderNum) => {
    if (!window.confirm(`Are you sure you want to accept order ${orderNum}?`)) return;
    setActionLoading(orderId);
    try {
      await api.post(`/orders/${orderId}/accept`);
      setToast({ type: 'success', message: `Order ${orderNum} accepted successfully.` });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to accept order.' });
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectOrder = async (orderId, orderNum) => {
    const reason = window.prompt(`Please enter the rejection reason for ${orderNum}:`, 'Product unavailable');
    if (reason === null) return;
    if (!reason.trim()) {
      alert('Rejection reason is required.');
      return;
    }
    setActionLoading(orderId);
    try {
      await api.post(`/orders/${orderId}/reject`, { reason });
      setToast({ type: 'success', message: `Order ${orderNum} rejected.` });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to reject order.' });
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
      </div>
    );
  }

  // Prepping charts data from actual records (No pre-made fake data fallback)
  const pieData = summary ? [
    { name: 'Pending', value: summary.statusCounts.PENDING_WHATSAPP_CONFIRMATION, color: '#f59e0b' },
    { name: 'Confirmed', value: summary.statusCounts.CONFIRMED, color: '#10b981' },
    { name: 'Processing', value: summary.statusCounts.PROCESSING, color: '#3b82f6' },
    { name: 'Packed', value: summary.statusCounts.PACKED, color: '#6366f1' },
    { name: 'Shipped', value: summary.statusCounts.SHIPPED, color: '#8b5cf6' },
    { name: 'Delivered', value: summary.statusCounts.DELIVERED, color: '#10b981' },
    { name: 'Rejected', value: summary.statusCounts.REJECTED, color: '#ef4444' },
    { name: 'Cancelled', value: summary.statusCounts.CANCELLED, color: '#6b7280' },
  ].filter(item => item.value > 0) : [];

  const hasSalesData = summary && summary.totalOrders > 0;

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg transition-all duration-300 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Low stock alerts panel (Real warning only) */}
      {lowStockList.length > 0 && (
        <div className="flex items-center justify-between rounded-xl bg-rose-50 border border-rose-100 p-4 text-xs text-rose-800 animate-pulse">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-rose-600" size={16} />
            <span>
              <strong>Inventory Notice:</strong> {lowStockList.length} items require stock adjustments.
            </span>
          </div>
          <Link to="/inventory" className="font-semibold text-rose-800 hover:underline">
            Manage Stock &rarr;
          </Link>
        </div>
      )}

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Total Orders"
          value={summary?.totalOrders || 0}
          icon={ShoppingBag}
          color="indigo"
          onClick={() => navigate('/orders')}
        />
        <KPICard
          title="New Orders"
          value={summary?.statusCounts?.PENDING_WHATSAPP_CONFIRMATION || 0}
          icon={Clock}
          color="amber"
          onClick={() => navigate('/orders?status=PENDING_WHATSAPP_CONFIRMATION')}
        />
        <KPICard
          title="Total Revenue (Delivered)"
          value={`₹${(summary?.totalRevenue || 0).toLocaleString('en-IN')}`}
          icon={TrendingUp}
          color="emerald"
          onClick={() => navigate('/revenue')}
        />
        <KPICard
          title="Low Stock / Out of Stock"
          value={`${(summary?.lowStockProducts || 0) + (summary?.outOfStockProducts || 0)} Items`}
          icon={AlertTriangle}
          color="rose"
          onClick={() => navigate('/inventory')}
        />
      </div>

      {/* Quick Actions Panel */}
      <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-450 mb-4">Quick Administrator Actions</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Link to="/products/new" className="flex items-center justify-center gap-2 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-500 transition-colors">
            <Plus size={14} /> Add Product
          </Link>
          <Link to="/orders?status=PENDING_WHATSAPP_CONFIRMATION" className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
            <Clock size={14} /> New Orders
          </Link>
          <Link to="/inventory" className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
            <Shirt size={14} /> Update Stock
          </Link>
          <Link to="/store-settings" className="flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors">
            <Settings size={14} /> Store Settings
          </Link>
        </div>
      </div>

      {/* Charts Layout (Real Data Empty states) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Sales Performance Chart */}
        <div className="lg:col-span-2 rounded-xl border border-gray-150 bg-white p-5 shadow-sm flex flex-col justify-between">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Sales Performance Trend</h3>
          {!hasSalesData ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-xs text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
              <TrendingUp className="text-gray-300 mb-2" size={32} />
              <p className="font-semibold text-gray-500">No revenue data available yet.</p>
              <p className="mt-1 max-w-xs text-gray-400">Sales performance trends will appear when your first client order has been placed.</p>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[{ name: 'Today', revenue: summary.todayRevenue }]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#d97706" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#d97706" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} />
                  <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#d97706" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Order Status Distribution */}
        <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm flex flex-col justify-between">
          <h3 className="text-sm font-bold text-gray-800 mb-4">Orders Distribution</h3>
          {pieData.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-center text-xs text-gray-400 bg-gray-50/50 rounded-xl border border-dashed border-gray-200">
              <LayoutDashboard className="text-gray-300 mb-2" size={32} />
              <p className="font-semibold text-gray-550">No orders received yet.</p>
              <p className="mt-1 max-w-xs text-gray-400">Order statuses distribution will populate automatically here.</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [value, 'Orders']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2 text-3xs font-medium text-gray-600">
                {pieData.map((entry) => (
                  <span key={entry.name} className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
                    {entry.name} ({entry.value})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Section: Recent Orders Table */}
      <div className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h3 className="text-sm font-bold text-gray-800">Recent Orders Activity</h3>
          <Link to="/orders" className="text-xs font-semibold text-amber-600 hover:text-amber-700">
            View All &rarr;
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/60 font-semibold text-gray-500">
                <th className="px-5 py-3.5">Order Code</th>
                <th className="px-5 py-3.5">Customer Name</th>
                <th className="px-5 py-3.5">Amount</th>
                <th className="px-5 py-3.5">City</th>
                <th className="px-5 py-3.5">Order Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-700">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-gray-400">
                    No orders received yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-gray-50/60">
                    <td className="px-5 py-3.5 font-bold text-gray-800">{order.orderNumber}</td>
                    <td className="px-5 py-3.5">
                      <div>
                        <p className="font-semibold text-gray-900">{order.customerName}</p>
                        <p className="text-2xs text-gray-455">{order.customerMobile}</p>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-bold text-gray-900">₹{parseFloat(order.finalTotal).toLocaleString('en-IN')}</td>
                    <td className="px-5 py-3.5 text-gray-500">{order.customerCity}</td>
                    <td className="px-5 py-3.5">
                      <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-3xs font-semibold ${
                        order.status === 'PENDING_WHATSAPP_CONFIRMATION' 
                          ? 'bg-amber-50 text-amber-700 border border-amber-100'
                          : order.status === 'DELIVERED'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                          : order.status === 'CANCELLED' || order.status === 'REJECTED'
                          ? 'bg-rose-50 text-rose-700 border border-rose-100'
                          : 'bg-blue-50 text-blue-700 border border-blue-100'
                      }`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="flex justify-end gap-1.5">
                        <Link
                          to={`/orders/${order.id}`}
                          className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-650 hover:bg-gray-50"
                          title="View Details"
                        >
                          <Eye size={13} />
                        </Link>
                        {order.status === 'PENDING_WHATSAPP_CONFIRMATION' && (
                          <>
                            <button
                              disabled={actionLoading === order.id}
                              onClick={() => handleAcceptOrder(order.id, order.orderNumber)}
                              className="flex h-7 w-7 items-center justify-center rounded-md bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-50"
                              title="Accept Order"
                            >
                              <Check size={13} />
                            </button>
                            <button
                              disabled={actionLoading === order.id}
                              onClick={() => handleRejectOrder(order.id, order.orderNumber)}
                              className="flex h-7 w-7 items-center justify-center rounded-md bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50"
                              title="Reject Order"
                            >
                              <X size={13} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
