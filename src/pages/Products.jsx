import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  Plus, 
  Search, 
  Edit2, 
  Archive, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  Filter,
  RefreshCw,
  Eye
} from 'lucide-react';

const Products = () => {
  // State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 10, search, categoryId, status };
      const [prodRes, catRes] = await Promise.all([
        api.get('/products', { params }),
        api.get('/categories')
      ]);
      setProducts(prodRes.data.products);
      setTotalCount(prodRes.data.totalCount);
      setTotalPages(prodRes.data.totalPages);
      setCategories(catRes.data);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [page, categoryId, status]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchData();
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategoryId('');
    setStatus('');
    setPage(1);
    setTimeout(fetchData, 0);
  };

  const handleArchive = async (productId, name) => {
    if (!window.confirm(`Are you sure you want to archive product "${name}"? This will mark it as inactive.`)) return;
    try {
      await api.delete(`/products/${productId}`);
      setToast({ type: 'success', message: `Product "${name}" archived.` });
      fetchData();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to archive product.' });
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
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg transition-all duration-300 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Product Catalog</h2>
          <span className="inline-flex h-5 items-center justify-center rounded-full bg-slate-100 px-2 text-2xs font-bold text-slate-700">
            {totalCount} Total
          </span>
        </div>
        
        <div className="flex gap-2">
          <Link
            to="/products/new"
            className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-amber-500 shadow-md shadow-amber-600/10"
          >
            <Plus size={15} /> Add New Product
          </Link>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end justify-between">
          <form onSubmit={handleSearchSubmit} className="flex flex-1 gap-2 max-w-md">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search by name, SKU or brand..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-xs text-gray-700 placeholder-gray-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
              />
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                <Search size={14} />
              </div>
            </div>
            <button type="submit" className="rounded-lg bg-slate-800 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-700">
              Filter
            </button>
          </form>

          <div className="flex flex-wrap gap-2 items-center">
            {/* Category Select */}
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
            >
              <option value="">All Categories</option>
              {categories.map(cat => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>

            {/* Status Select */}
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="DRAFT">Draft</option>
              <option value="INACTIVE">Archived</option>
            </select>

            <button
              onClick={handleResetFilters}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-650 hover:bg-gray-50"
              title="Reset"
            >
              <RefreshCw size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Product List Table */}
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
                    <th className="px-5 py-3.5">SKU Code</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Price</th>
                    <th className="px-5 py-3.5">Total Stock</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-gray-700">
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-12 text-center text-xs text-gray-400">
                        No products found in catalog.
                      </td>
                    </tr>
                  ) : (
                    products.map((product) => (
                      <tr key={product.id} className="hover:bg-gray-50/60">
                        <td className="px-5 py-3.5">
                          <div className="h-10 w-10 overflow-hidden rounded-lg bg-gray-55 border border-gray-200 flex-shrink-0">
                            <img
                              src={product.primaryImage || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=80'}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <div>
                            <p className="font-bold text-gray-900 truncate max-w-xs">{product.name}</p>
                            <p className="text-3xs text-gray-450 mt-0.5 font-medium">{product.brand}</p>
                          </div>
                        </td>
                        <td className="px-5 py-3.5 font-semibold text-gray-600">{product.sku}</td>
                        <td className="px-5 py-3.5 text-gray-500">{product.category.name}</td>
                        <td className="px-5 py-3.5">
                          <div>
                            <p className="font-bold text-gray-900">₹{parseFloat(product.sellingPrice).toLocaleString('en-IN')}</p>
                            {parseFloat(product.originalPrice) > parseFloat(product.sellingPrice) && (
                              <p className="text-3xs text-gray-400 line-through">₹{parseFloat(product.originalPrice).toLocaleString('en-IN')}</p>
                            )}
                          </div>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`font-semibold ${
                            product.totalStock === 0 
                              ? 'text-rose-600' 
                              : product.totalStock <= 10 
                              ? 'text-amber-600' 
                              : 'text-gray-600'
                          }`}>
                            {product.totalStock} units
                          </span>
                        </td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-3xs font-semibold border ${
                            product.status === 'ACTIVE'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : product.status === 'DRAFT'
                              ? 'bg-amber-50 text-amber-700 border-amber-100'
                              : 'bg-rose-50 text-rose-700 border-rose-100'
                          }`}>
                            {product.status}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right">
                          <div className="flex justify-end gap-1.5">
                            <Link
                              to={`/products/${product.id}/edit`}
                              className="flex h-7 w-7 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50"
                              title="Edit Product"
                            >
                              <Edit2 size={13} />
                            </Link>
                            {product.status !== 'INACTIVE' && (
                              <button
                                onClick={() => handleArchive(product.id, product.name)}
                                className="flex h-7 w-7 items-center justify-center rounded-md border border-rose-200 text-rose-500 hover:bg-rose-50"
                                title="Archive Product"
                              >
                                <Archive size={13} />
                              </button>
                            )}
                          </div>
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
    </div>
  );
};

export default Products;
