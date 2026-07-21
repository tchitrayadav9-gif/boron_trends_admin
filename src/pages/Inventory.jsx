import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { 
  Search, 
  Package, 
  ArrowUpDown, 
  ChevronLeft, 
  ChevronRight, 
  RefreshCw, 
  Clock, 
  Edit2, 
  Check, 
  X,
  AlertTriangle
} from 'lucide-react';

const Inventory = () => {
  const [activeTab, setActiveTab] = useState('stock'); // 'stock' or 'logs'

  // Tab 1: Stock Matrix State
  const [inventory, setInventory] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState(''); // '', 'LOW_STOCK', 'OUT_OF_STOCK', 'IN_STOCK'
  const [loading, setLoading] = useState(true);

  // Tab 2: Logs state
  const [logs, setLogs] = useState([]);
  const [logsTotalCount, setLogsTotalCount] = useState(0);
  const [logsTotalPages, setLogsTotalPages] = useState(0);
  const [logsPage, setLogsPage] = useState(1);
  const [logsLoading, setLogsLoading] = useState(false);

  // Quick Edit panel state
  const [editingVariantId, setEditingVariantId] = useState(null);
  const [adjustType, setAdjustType] = useState('SET'); // 'SET', 'ADD', 'REMOVE'
  const [adjustQty, setAdjustQty] = useState('');
  const [adjustReason, setAdjustReason] = useState('New stock received');
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);

  // Fetch Inventory Matrix
  const fetchInventory = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15, search, status };
      const response = await api.get('/inventory', { params });
      setInventory(response.data.inventory);
      setTotalCount(response.data.totalCount);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  // Fetch Logs Matrix
  const fetchLogs = async () => {
    setLogsLoading(true);
    try {
      const params = { page: logsPage, limit: 20 };
      const response = await api.get('/inventory/logs', { params });
      setLogs(response.data.logs);
      setLogsTotalCount(response.data.totalCount);
      setLogsTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching logs:', error);
    } finally {
      setLogsLoading(false);
    }
  };

  useEffect(() => {
    if (activeTab === 'stock') {
      fetchInventory();
    } else {
      fetchLogs();
    }
  }, [activeTab, page, logsPage, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchInventory();
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPage(1);
    setTimeout(fetchInventory, 0);
  };

  // Execute Stock Adjustment
  const handleSaveAdjustment = async (variantId, name) => {
    if (adjustQty === '' || isNaN(adjustQty)) {
      alert('Please enter a valid quantity.');
      return;
    }
    const qtyNum = parseInt(adjustQty);
    if (qtyNum < 0) {
      alert('Quantity must be positive. Select REMOVE to subtract stock.');
      return;
    }

    setActionLoading(true);
    try {
      await api.post(`/inventory/${variantId}/adjust`, {
        actionType: adjustType,
        quantity: qtyNum,
        reason: adjustReason
      });

      setToast({ type: 'success', message: `Adjusted inventory for ${name}.` });
      setEditingVariantId(null);
      setAdjustQty('');
      setAdjustReason('New stock received');
      fetchInventory();
    } catch (err) {
      console.error(err);
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to adjust stock.' });
    } finally {
      setActionLoading(false);
    }
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  return (
    <div className="space-y-6">
      {/* Toast notifications */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg transition-all duration-300 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Tabs Layout */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => {
            setActiveTab('stock');
            setPage(1);
          }}
          className={`flex items-center gap-1.5 border-b-2 px-5 py-3 text-sm font-semibold transition-all ${
            activeTab === 'stock'
              ? 'border-amber-600 text-amber-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Package size={16} /> Inventory Stock
        </button>
        <button
          onClick={() => {
            setActiveTab('logs');
            setLogsPage(1);
          }}
          className={`flex items-center gap-1.5 border-b-2 px-5 py-3 text-sm font-semibold transition-all ${
            activeTab === 'logs'
              ? 'border-amber-600 text-amber-600'
              : 'border-transparent text-gray-500 hover:text-gray-700'
          }`}
        >
          <Clock size={16} /> Stock Movement Logs
        </button>
      </div>

      {/* TAB 1 CONTENT: STOCK MATRIX */}
      {activeTab === 'stock' && (
        <div className="space-y-6">
          {/* Filters section */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end justify-between">
              <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 max-w-md">
                <div className="relative flex-1">
                  <input
                    type="text"
                    placeholder="Search by SKU code or product name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-750 placeholder-gray-400 focus:border-amber-500 focus:outline-none"
                  />
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <Search size={14} />
                  </div>
                </div>
                <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">
                  Filter
                </button>
              </form>

              <div className="flex gap-2">
                <select
                  value={status}
                  onChange={(e) => {
                    setStatus(e.target.value);
                    setPage(1);
                  }}
                  className="rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
                >
                  <option value="">All Stock Levels</option>
                  <option value="IN_STOCK">In Stock (Normal)</option>
                  <option value="LOW_STOCK">Low Stock (≤ 5)</option>
                  <option value="OUT_OF_STOCK">Out of Stock (0)</option>
                </select>

                <button
                  onClick={handleResetFilters}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-650 hover:bg-gray-50"
                  title="Reset Filters"
                >
                  <RefreshCw size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* Grid Layout Table */}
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
                        <th className="px-5 py-3.5">Image</th>
                        <th className="px-5 py-3.5">Product Name</th>
                        <th className="px-5 py-3.5">Variant SKU</th>
                        <th className="px-5 py-3.5">Details</th>
                        <th className="px-5 py-3.5">Stock Status</th>
                        <th className="px-5 py-3.5 w-40">Current Stock</th>
                        <th className="px-5 py-3.5 text-right w-24">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {inventory.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                            No variant sizes match search criteria.
                          </td>
                        </tr>
                      ) : (
                        inventory.map((v) => {
                          const isEditing = editingVariantId === v.id;
                          return (
                            <tr key={v.id} className="hover:bg-gray-50/40 align-middle">
                              <td className="px-5 py-2.5">
                                <div className="h-9 w-9 overflow-hidden rounded-md bg-gray-50 border border-gray-200">
                                  <img
                                    src={v.primaryImage || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=80'}
                                    alt={v.productName}
                                    className="h-full w-full object-cover"
                                  />
                                </div>
                              </td>
                              <td className="px-5 py-2.5 font-bold text-gray-900">{v.productName}</td>
                              <td className="px-5 py-2.5 font-mono text-gray-500">{v.sku}</td>
                              <td className="px-5 py-2.5">
                                <span className="inline-flex gap-2">
                                  <span>Size: <strong>{v.size}</strong></span>
                                  <span>Color: <strong>{v.color}</strong></span>
                                </span>
                              </td>
                              <td className="px-5 py-2.5">
                                <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-3xs font-semibold ${
                                  v.stockStatus === 'OUT OF STOCK'
                                    ? 'bg-rose-50 text-rose-700 border-rose-100'
                                    : v.stockStatus === 'LOW STOCK'
                                    ? 'bg-amber-50 text-amber-700 border-amber-100'
                                    : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                }`}>
                                  {v.stockStatus}
                                </span>
                              </td>
                              
                              {/* Stock Adjustment Input box */}
                              <td className="px-5 py-2.5">
                                {isEditing ? (
                                  <div className="space-y-1.5 p-2 bg-gray-50 rounded-lg border border-gray-200">
                                    <div className="flex gap-1">
                                      <select
                                        value={adjustType}
                                        onChange={(e) => setAdjustType(e.target.value)}
                                        className="rounded border border-gray-300 bg-white p-1 text-3xs focus:outline-none"
                                      >
                                        <option value="SET">SET TO</option>
                                        <option value="ADD">ADD (+)</option>
                                        <option value="REMOVE">SUB (-)</option>
                                      </select>
                                      <input
                                        type="number"
                                        min="0"
                                        placeholder="Qty"
                                        value={adjustQty}
                                        onChange={(e) => setAdjustQty(e.target.value)}
                                        className="w-16 rounded border border-gray-300 bg-white p-1 text-3xs focus:outline-none"
                                      />
                                    </div>
                                    <input
                                      type="text"
                                      placeholder="Reason..."
                                      value={adjustReason}
                                      onChange={(e) => setAdjustReason(e.target.value)}
                                      className="w-full rounded border border-gray-200 bg-white p-1 text-3xs focus:outline-none"
                                    />
                                  </div>
                                ) : (
                                  <span className="text-sm font-bold text-gray-800">{v.stock} units</span>
                                )}
                              </td>

                              <td className="px-5 py-2.5 text-right">
                                {isEditing ? (
                                  <div className="flex justify-end gap-1">
                                    <button
                                      disabled={actionLoading}
                                      onClick={() => handleSaveAdjustment(v.id, `${v.productName} (${v.size}/${v.color})`)}
                                      className="flex h-7 w-7 items-center justify-center rounded bg-emerald-600 text-white hover:bg-emerald-500"
                                      title="Save"
                                    >
                                      <Check size={13} />
                                    </button>
                                    <button
                                      onClick={() => setEditingVariantId(null)}
                                      className="flex h-7 w-7 items-center justify-center rounded bg-gray-200 text-gray-600 hover:bg-gray-300"
                                      title="Cancel"
                                    >
                                      <X size={13} />
                                    </button>
                                  </div>
                                ) : (
                                  <button
                                    onClick={() => {
                                      setEditingVariantId(v.id);
                                      setAdjustType('SET');
                                      setAdjustQty(v.stock.toString());
                                      setAdjustReason('Manual stock correction');
                                    }}
                                    className="inline-flex items-center gap-1 text-2xs font-semibold text-amber-600 hover:text-amber-700 bg-amber-50 px-2.5 py-1 rounded"
                                  >
                                    <Edit2 size={11} /> Adjust
                                  </button>
                                )}
                              </td>
                            </tr>
                          );
                        })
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
        </div>
      )}

      {/* TAB 2 CONTENT: STOCK MOVEMENT LOGS */}
      {activeTab === 'logs' && (
        <div className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
          {logsLoading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/60 font-semibold text-gray-500">
                      <th className="px-5 py-3.5">Product</th>
                      <th className="px-5 py-3.5">SKU / Variant</th>
                      <th className="px-5 py-3.5">Movement Detail</th>
                      <th className="px-5 py-3.5">Action</th>
                      <th className="px-5 py-3.5">Reason</th>
                      <th className="px-5 py-3.5">Admin User</th>
                      <th className="px-5 py-3.5">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {logs.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-12 text-center text-xs text-gray-400">
                          No stock movements logged.
                        </td>
                      </tr>
                    ) : (
                      logs.map((log) => (
                        <tr key={log.id} className="hover:bg-gray-50/50">
                          <td className="px-5 py-3.5 font-bold text-gray-900">{log.product.name}</td>
                          <td className="px-5 py-3.5">
                            <div>
                              <p className="font-semibold text-gray-750">{log.variant.sku}</p>
                              <p className="text-3xs text-gray-450 uppercase font-semibold">Size: {log.variant.size} | Color: {log.variant.color}</p>
                            </div>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className="flex items-center gap-1.5">
                              <span className="text-gray-400 font-semibold">{log.previousStock}</span>
                              <span className="text-gray-300">&rarr;</span>
                              <span className={`font-bold ${log.quantityChange > 0 ? 'text-emerald-600' : log.quantityChange < 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                                {log.quantityChange > 0 ? `+${log.quantityChange}` : log.quantityChange}
                              </span>
                              <span className="text-gray-350">(=)</span>
                              <span className="font-bold text-gray-900">{log.newStock}</span>
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span className={`inline-flex items-center rounded px-1.5 py-0.5 text-3xs font-semibold ${
                              log.actionType === 'ADD' 
                                ? 'bg-emerald-50 text-emerald-600' 
                                : log.actionType === 'REMOVE' 
                                ? 'bg-rose-50 text-rose-600' 
                                : 'bg-blue-50 text-blue-600'
                            }`}>
                              {log.actionType}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-gray-650 max-w-xs truncate" title={log.reason}>
                            {log.reason}
                          </td>
                          <td className="px-5 py-3.5 text-gray-500">{log.admin?.email || 'System Flow'}</td>
                          <td className="px-5 py-3.5 text-gray-450">
                            {new Date(log.createdAt).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Logs Pagination */}
              {logsTotalPages > 1 && (
                <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 text-slate-500">
                  <span className="text-2xs font-semibold uppercase tracking-wider text-gray-450">
                    Page {logsPage} of {logsTotalPages}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      disabled={logsPage === 1}
                      onClick={() => setLogsPage(p => Math.max(1, p - 1))}
                      className="flex h-8 w-8 items-center justify-center rounded border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      disabled={logsPage === logsTotalPages}
                      onClick={() => setLogsPage(p => Math.min(logsTotalPages, p + 1))}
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
      )}
    </div>
  );
};

export default Inventory;
