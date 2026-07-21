import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Search, 
  User, 
  MapPin, 
  ChevronLeft, 
  ChevronRight, 
  Eye, 
  X, 
  Phone, 
  Mail,
  IndianRupee,
  ShoppingBag
} from 'lucide-react';

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Customer Detail Drawer state
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, search };
      const response = await api.get('/customers', { params });
      setCustomers(response.data.customers);
      setTotalCount(response.data.totalCount);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchCustomerDetail = async (id) => {
    setDetailLoading(true);
    try {
      const response = await api.get(`/customers/${id}`);
      setCustomerDetail(response.data);
    } catch (error) {
      console.error('Error loading customer profile detail:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [page]);

  useEffect(() => {
    if (selectedCustomerId) {
      fetchCustomerDetail(selectedCustomerId);
    } else {
      setCustomerDetail(null);
    }
  }, [selectedCustomerId]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchCustomers();
  };

  return (
    <div className="space-y-6 relative">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Store Customers</h2>
          <span className="inline-flex h-5 items-center justify-center rounded-full bg-slate-100 px-2 text-2xs font-bold text-slate-700">
            {totalCount} Active Accounts
          </span>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex max-w-sm flex-1 items-center gap-2">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search Name, Email or Phone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-700 placeholder-gray-400 focus:border-amber-500 focus:outline-none"
            />
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
              <Search size={14} />
            </div>
          </div>
          <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">
            Search
          </button>
        </form>
      </div>

      {/* Customers List Table */}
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
                    <th className="px-5 py-3.5">Name</th>
                    <th className="px-5 py-3.5">Email</th>
                    <th className="px-5 py-3.5">Mobile</th>
                    <th className="px-5 py-3.5">Total Orders</th>
                    <th className="px-5 py-3.5">Total Spend</th>
                    <th className="px-5 py-3.5">Created Date</th>
                    <th className="px-5 py-3.5 text-right">View History</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {customers.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                        No customer accounts found.
                      </td>
                    </tr>
                  ) : (
                    customers.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50/40">
                        <td className="px-5 py-3.5">
                          <div className="flex items-center gap-2.5">
                            <div className="flex h-7 w-7 items-center justify-center rounded bg-amber-50 font-bold text-amber-650">
                              {c.name.slice(0, 1).toUpperCase()}
                            </div>
                            <span className="font-bold text-gray-900">{c.name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 text-gray-650">{c.email}</td>
                        <td className="px-5 py-3.5 font-semibold text-gray-600">{c.mobileNumber}</td>
                        <td className="px-5 py-3.5 font-bold text-slate-800">{c.totalOrders} orders</td>
                        <td className="px-5 py-3.5 font-bold text-gray-900">
                          ₹{c.totalSpending.toLocaleString('en-IN')}
                        </td>
                        <td className="px-5 py-3.5 text-gray-550">
                          {new Date(c.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <button
                            onClick={() => setSelectedCustomerId(c.id)}
                            className="inline-flex h-7 items-center gap-1 border border-gray-250 hover:bg-gray-55 text-gray-600 px-3 rounded text-2xs font-semibold"
                          >
                            <Eye size={12} /> Detail Profile
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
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

      {/* CUSTOMER PROFILE DRAWER */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay */}
          <div 
            onClick={() => setSelectedCustomerId(null)} 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />
          
          {/* Drawer body */}
          <div className="relative flex w-full max-w-lg flex-col bg-white shadow-2xl transition-transform transform duration-300">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 bg-gray-50/60">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-550">Customer Profile details</span>
              <button 
                onClick={() => setSelectedCustomerId(null)} 
                className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 hover:bg-gray-150 text-gray-550"
              >
                <X size={16} />
              </button>
            </div>

            {/* Scrollable details */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs text-slate-700">
              {detailLoading || !customerDetail ? (
                <div className="flex h-64 items-center justify-center">
                  <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
                </div>
              ) : (
                <>
                  {/* General Profile card */}
                  <div className="rounded-xl border border-gray-150 p-5 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500 text-white font-bold text-lg">
                        {customerDetail.profile.name.slice(0, 1).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-gray-900">{customerDetail.profile.name}</h4>
                        <p className="text-3xs text-gray-400 font-semibold uppercase tracking-wider mt-0.5">
                          Member since {new Date(customerDetail.profile.createdAt).toLocaleDateString('en-IN')}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-gray-100 pt-3 text-gray-600">
                      <div className="flex items-center gap-2">
                        <Phone size={14} className="text-gray-450" />
                        <span>{customerDetail.profile.mobileNumber}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Mail size={14} className="text-gray-450" />
                        <span>{customerDetail.profile.email}</span>
                      </div>
                    </div>
                  </div>

                  {/* Summary statistics */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-gray-100 p-3 bg-slate-50/50 text-center">
                      <p className="text-3xs font-semibold text-gray-400 uppercase tracking-wider">Total Orders</p>
                      <p className="text-md font-bold text-slate-900 mt-1">{customerDetail.metrics.totalOrders}</p>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3 bg-emerald-50/20 text-center">
                      <p className="text-3xs font-semibold text-gray-400 uppercase tracking-wider">Delivered</p>
                      <p className="text-md font-bold text-emerald-700 mt-1">{customerDetail.metrics.deliveredOrdersCount}</p>
                    </div>
                    <div className="rounded-xl border border-gray-100 p-3 bg-rose-50/20 text-center">
                      <p className="text-3xs font-semibold text-gray-400 uppercase tracking-wider">Cancelled</p>
                      <p className="text-md font-bold text-rose-700 mt-1">{customerDetail.metrics.cancelledOrdersCount}</p>
                    </div>
                  </div>

                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/10 p-4 text-center flex items-center justify-between">
                    <span className="font-semibold text-emerald-800">Total Store Spend (Completed Invoices)</span>
                    <span className="font-bold text-emerald-700 text-sm">₹{customerDetail.metrics.totalSpending.toLocaleString('en-IN')}</span>
                  </div>

                  {/* Addresses List */}
                  <div className="space-y-3">
                    <h5 className="text-2xs font-bold text-gray-800 uppercase tracking-wider border-b border-gray-100 pb-1 flex items-center gap-1">
                      <MapPin size={13} className="text-amber-600" /> Saved Delivery Addresses
                    </h5>
                    {customerDetail.addresses.length === 0 ? (
                      <p className="text-gray-400 italic">No saved addresses on profile.</p>
                    ) : (
                      <div className="space-y-2">
                        {customerDetail.addresses.map((address) => (
                          <div key={address.id} className="rounded-lg border border-gray-100 p-3 hover:bg-gray-50/50 leading-relaxed">
                            <p className="font-semibold text-gray-850">{address.name} ({address.mobileNumber})</p>
                            <p className="text-gray-550 mt-1">
                              {address.streetAddress}, {address.area ? `${address.area}, ` : ''}{address.landmark ? `Landmark: ${address.landmark}, ` : ''}
                              {address.city}, {address.district}, {address.state} - <strong>{address.pinCode}</strong>
                            </p>
                            {address.isDefault && (
                              <span className="mt-1.5 inline-flex items-center rounded bg-slate-100 px-1.5 py-0.5 text-3xs font-semibold text-slate-700">
                                Default Shipping
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Order history */}
                  <div className="space-y-3">
                    <h5 className="text-2xs font-bold text-gray-850 uppercase tracking-wider border-b border-gray-100 pb-1 flex items-center gap-1">
                      <ShoppingBag size={13} className="text-amber-600" /> Order History Timeline
                    </h5>
                    {customerDetail.orders.length === 0 ? (
                      <p className="text-gray-400 italic">No orders logged.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {customerDetail.orders.map((order) => (
                          <Link 
                            key={order.id} 
                            to={`/orders/${order.id}`}
                            onClick={() => setSelectedCustomerId(null)}
                            className="flex justify-between items-center p-3 rounded-lg border border-gray-100 hover:border-amber-400 hover:bg-amber-50/5 transition-all text-xs"
                          >
                            <div>
                              <p className="font-bold text-gray-850">{order.orderNumber}</p>
                              <p className="text-3xs text-gray-400 font-semibold mt-0.5 uppercase tracking-wider">
                                {new Date(order.createdAt).toLocaleDateString('en-IN')}
                              </p>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-gray-900">₹{parseFloat(order.finalTotal).toLocaleString('en-IN')}</p>
                              <span className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-3xs font-semibold border mt-1 ${
                                order.status === 'DELIVERED' 
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                  : order.status === 'CANCELLED' || order.status === 'REJECTED'
                                  ? 'bg-rose-50 text-rose-700 border-rose-100'
                                  : 'bg-amber-50 text-amber-750 border-amber-100'
                              }`}>
                                {order.status.replace(/_/g, ' ')}
                              </span>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Customers;
