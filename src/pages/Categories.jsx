import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Plus, Edit2, Trash2, Tag, ChevronDown, ChevronUp, FolderKanban, ShieldAlert } from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Expanded Category IDs
  const [expandedCatIds, setExpandedCatIds] = useState({});

  // Add Category form state
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catDisplayOrder, setCatDisplayOrder] = useState('0');
  const [editingCatId, setEditingCatId] = useState(null);

  // Add Subcategory form state
  const [subName, setSubName] = useState('');
  const [subDesc, setSubDesc] = useState('');
  const [selectedParentId, setSelectedParentId] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const toggleExpand = (catId) => {
    setExpandedCatIds(prev => ({
      ...prev,
      [catId]: !prev[catId]
    }));
  };

  // Submit Category (Create or Update)
  const handleCategorySubmit = async (e) => {
    e.preventDefault();
    if (!catName.trim()) return;

    try {
      if (editingCatId) {
        await api.patch(`/categories/${editingCatId}`, {
          name: catName,
          description: catDesc,
          displayOrder: parseInt(catDisplayOrder) || 0
        });
        setToast({ type: 'success', message: 'Category updated successfully.' });
      } else {
        await api.post('/categories', {
          name: catName,
          description: catDesc,
          displayOrder: parseInt(catDisplayOrder) || 0
        });
        setToast({ type: 'success', message: 'Category created successfully.' });
      }
      
      // Clear forms
      setCatName('');
      setCatDesc('');
      setCatDisplayOrder('0');
      setEditingCatId(null);
      fetchCategories();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Action failed.' });
    }
  };

  const handleEditCategory = (cat) => {
    setEditingCatId(cat.id);
    setCatName(cat.name);
    setCatDesc(cat.description || '');
    setCatDisplayOrder(cat.displayOrder.toString());
  };

  const handleDeleteCategory = async (catId, name) => {
    if (!window.confirm(`Are you sure you want to delete category "${name}"? This deletes all subcategories, too.`)) return;
    try {
      await api.delete(`/categories/${catId}`);
      setToast({ type: 'success', message: `Category "${name}" deleted.` });
      fetchCategories();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to delete.' });
    }
  };

  // Submit Subcategory
  const handleSubcategorySubmit = async (e) => {
    e.preventDefault();
    if (!subName.trim() || !selectedParentId) return;

    try {
      await api.post('/subcategories', {
        categoryId: selectedParentId,
        name: subName,
        description: subDesc
      });

      setToast({ type: 'success', message: 'Subcategory added successfully.' });
      setSubName('');
      setSubDesc('');
      setSelectedParentId('');
      fetchCategories();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to add subcategory.' });
    }
  };

  const handleDeleteSubcategory = async (subId, name) => {
    if (!window.confirm(`Are you sure you want to delete subcategory "${name}"?`)) return;
    try {
      await api.delete(`/subcategories/${subId}`);
      setToast({ type: 'success', message: `Subcategory "${name}" deleted.` });
      fetchCategories();
    } catch (err) {
      setToast({ type: 'error', message: 'Failed to delete subcategory.' });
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

      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
        <div>
          <h2 className="text-lg font-bold text-gray-800">Categories and Subcategories</h2>
          <p className="text-3xs font-semibold text-gray-450 uppercase tracking-wider mt-0.5">
            Organize catalog filters for navigation
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Forms */}
        <div className="space-y-6">
          {/* Category Form */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <FolderKanban size={15} className="text-amber-600" />
              {editingCatId ? 'Edit Parent Category' : 'Create Parent Category'}
            </h3>
            
            <form onSubmit={handleCategorySubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Category Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shirts, Bottomwear"
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Description</label>
                <textarea
                  rows={2}
                  placeholder="Brief description showing on listings..."
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Display Order</label>
                <input
                  type="number"
                  placeholder="0"
                  value={catDisplayOrder}
                  onChange={(e) => setCatDisplayOrder(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex gap-2">
                {editingCatId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCatId(null);
                      setCatName('');
                      setCatDesc('');
                      setCatDisplayOrder('0');
                    }}
                    className="flex-1 rounded-lg border border-gray-200 bg-white text-gray-700 py-2.5 hover:bg-gray-50 text-center font-semibold"
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-amber-600 hover:bg-amber-500 text-white py-2.5 font-semibold shadow-md shadow-amber-600/10"
                >
                  {editingCatId ? 'Update Category' : 'Add Category'}
                </button>
              </div>
            </form>
          </div>

          {/* Subcategory Form (Enabled only when categories exist) */}
          {categories.length > 0 && (
            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-4 flex items-center gap-1.5">
                <Tag size={14} className="text-amber-600" />
                Create Subcategory
              </h3>
              
              <form onSubmit={handleSubcategorySubmit} className="space-y-4 text-xs">
                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Parent Category *</label>
                  <select
                    required
                    value={selectedParentId}
                    onChange={(e) => setSelectedParentId(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="">Select Parent</option>
                    {categories.map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Subcategory Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Casual Shirts, Cargo Pants"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Description</label>
                  <textarea
                    rows={2}
                    placeholder="Optional description details..."
                    value={subDesc}
                    onChange={(e) => setSubDesc(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-800 hover:bg-slate-700 text-white py-2.5 font-semibold"
                >
                  Create Subcategory
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Column: Accordion Lists */}
        <div className="lg:col-span-2 space-y-3">
          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
            </div>
          ) : categories.length === 0 ? (
            <div className="rounded-xl border border-dashed border-gray-200 py-16 text-center text-xs text-gray-400">
              No categories exist. Create one using the form on the left.
            </div>
          ) : (
            categories.map((cat) => {
              const isExpanded = !!expandedCatIds[cat.id];
              return (
                <div key={cat.id} className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
                  {/* Category Header Bar */}
                  <div
                    onClick={() => toggleExpand(cat.id)}
                    className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-gray-50/40 select-none"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-650">
                        <FolderKanban size={15} />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-gray-900">{cat.name}</h4>
                        <span className="text-3xs font-semibold text-gray-450 uppercase mt-0.5 tracking-wider inline-flex gap-2">
                          <span>Order: {cat.displayOrder}</span>
                          <span>•</span>
                          <span>{cat._count.products} products</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleEditCategory(cat)}
                        className="p-1 rounded text-gray-550 hover:bg-gray-100"
                        title="Edit Category"
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="p-1 rounded text-rose-500 hover:bg-rose-50"
                        title="Delete Category"
                      >
                        <Trash2 size={13} />
                      </button>
                      <button
                        onClick={() => toggleExpand(cat.id)}
                        className="p-1 rounded text-gray-400 hover:bg-gray-100"
                      >
                        {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Subcategories Block */}
                  {isExpanded && (
                    <div className="border-t border-gray-100 bg-gray-50/30 p-5 text-xs space-y-4">
                      {cat.description && (
                        <p className="text-2xs text-gray-500 bg-white p-3 rounded-lg border border-gray-100 italic">
                          "{cat.description}"
                        </p>
                      )}

                      <div className="space-y-2">
                        <h5 className="text-2xs font-semibold text-gray-450 uppercase tracking-wider mb-2">Nested Subcategories</h5>
                        
                        {cat.subcategories.length === 0 ? (
                          <div className="text-center py-4 text-2xs text-gray-400 bg-white rounded-lg border border-gray-100">
                            No subcategories added to this section yet.
                          </div>
                        ) : (
                          <div className="space-y-1.5">
                            {cat.subcategories.map((sub) => (
                              <div key={sub.id} className="flex items-center justify-between bg-white px-4 py-2.5 rounded-lg border border-gray-100">
                                <div>
                                  <p className="font-semibold text-gray-800">{sub.name}</p>
                                  {sub.description && (
                                    <p className="text-3xs text-gray-450 truncate max-w-xs">{sub.description}</p>
                                  )}
                                </div>
                                <button
                                  onClick={() => handleDeleteSubcategory(sub.id, sub.name)}
                                  className="text-rose-500 hover:text-rose-750 p-1 rounded hover:bg-rose-50"
                                  title="Delete Subcategory"
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Categories;
