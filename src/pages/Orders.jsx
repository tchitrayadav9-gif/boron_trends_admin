import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { 
  Search, 
  Filter, 
  Eye, 
  Check, 
  X, 
  Clock, 
  Trash2,
  Calendar,
  MapPin,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

const Orders = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatus = searchParams.get('status') || '';

  // State Management
  const [orders, setOrders] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [toast, setToast] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(initialStatus);
  const [city, setCity] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Fetch Orders
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 15,
        search,
        status,
        city,
        startDate,
        endDate,
        sortBy,
        sortOrder
      };
      
      const response = await api.get('/orders', { params });
      setOrders(response.data.orders);
      setTotalCount(response.data.totalCount);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page, status, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchOrders();
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setCity('');
    setStartDate('');
    setEndDate('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
    setSearchParams({});
    // Fetch directly after resetting
    setTimeout(fetchOrders, 0);
  };

  const handleAcceptOrder = async (orderId, orderNum) => {
    if (!window.confirm(`Are you sure you want to accept order ${orderNum}?`)) return;
    setActionLoading(orderId);
    try {
      await api.post(`/orders/${orderId}/accept`);
      setToast({ type: 'success', message: `Order ${orderNum} accepted successfully.` });
      fetchOrders();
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
      fetchOrders();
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

  // Order Status Badges utility
  const getStatusBadgeClass = (s) => {
    switch (s) {
      case 'PENDING_WHATSAPP_CONFIRMATION':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'CONFIRMED':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'PROCESSING':
        return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'PACKED':
        return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'SHIPPED':
        return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'DELIVERED':
        return 'bg-green-150 text-green-800 border-green-200';
      case 'REJECTED':
      case 'CANCELLED':
        return 'bg-rose-50 text-rose-700 border-rose-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg transition-all duration-300 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Page Header and Quick Search */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Orders List</h2>
          <span className="inline-flex h-5 items-center justify-center rounded-full bg-slate-100 px-2 text-2xs font-bold text-slate-700">
            {totalCount} Total
          </span>
        </div>
        
        <form onSubmit={handleSearchSubmit} className="flex max-w-sm flex-1 items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search Code, Customer or Mobile..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-700 placeholder-gray-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search size={14} />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500">
            Search
          </button>
        </form>
      </div>

      {/* Advanced Filters Panel */}
      <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-2 border-b border-gray-100 pb-3 mb-4">
          <Filter size={15} className="text-gray-400" />
          <h3 className="text-xs font-semibold text-gray-650 uppercase tracking-wider">Filter and Sort Parameters</h3>
        </div>
        
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Status Select */}
          <div>
            <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="PENDING_WHATSAPP_CONFIRMATION">Pending Confirmation</option>
              <option value="CONFIRMED">Confirmed</option>
              <option value="PROCESSING">Processing</option>
              <option value="PACKED">Packed</option>
              <option value="SHIPPED">Shipped</option>
              <option value="DELIVERED">Delivered</option>
              <option value="REJECTED">Rejected</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>

          {/* City Input */}
          <div>
            <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">City</label>
            <input
              type="text"
              placeholder="e.g. Bhongir"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* Start Date */}
          <div>
            <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">From Date</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">To Date</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
            />
          </div>

          {/* Sorting */}
          <div>
            <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Sort By</label>
            <div className="flex gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="flex-1 rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
              >
                <option value="createdAt">Order Date</option>
                <option value="finalTotal">Total Amount</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                className="w-20 rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
              >
                <option value="desc">Desc</option>
                <option value="asc">Asc</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-gray-100">
          <button
            onClick={handleResetFilters}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-4 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RefreshCw size={13} /> Reset Filters
          </button>
          <button
            onClick={() => {
              setPage(1);
              fetchOrders();
            }}
            className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700"
          >
            Apply Filters
          </button>
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50/60 font-semibold text-gray-500">
                    <th className="px-5 py-3.5">Order Code</th>
                    <th className="px-5 py-3.5">Customer details</th>
                    <th className="px-5 py-3.5">Items</th>
                    <th className="px-5 py-3.5">Final Total</th>
                    <th className="px-5 py-3.5">Location</th>
                    <th className="px-5 py-3.5">Order Date</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-xs text-gray-400">
                        No orders match your criteria.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const itemsText = order.items.map(item => `${item.productName} (${item.size}/${item.color}) x${item.quantity}`).join(', ');
                      return (
                        <tr key={order.id} className="hover:bg-gray-50/60">
                          <td className="px-5 py-3.5 font-bold text-gray-800">{order.orderNumber}</td>
                          <td className="px-5 py-3.5">
                            <div>
                              <p className="font-semibold text-gray-900">{order.customerName}</p>
                              <p className="text-2xs text-gray-450">{order.customerMobile}</p>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 max-w-xs truncate" title={itemsText}>
                            {itemsText}
                          </td>
                          <td className="px-5 py-3.5 font-bold text-gray-900">
                            ₹{parseFloat(order.finalTotal).toLocaleString('en-IN')}
                          </td>
                          <td className="px-5 py-3.5 text-gray-500">
                            <span className="flex items-center gap-1">
                              <MapPin size={12} className="text-gray-450" />
                              {order.customerCity}, {order.customerState}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-gray-500">
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric'
                            })}
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-3xs font-semibold ${getStatusBadgeClass(order.status)}`}>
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
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination controls */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 text-slate-500">
                <span className="text-2xs font-semibold uppercase tracking-wider text-gray-450">
                  Page {page} of {totalPages}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    disabled={page === 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    disabled={page === totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default Orders;
