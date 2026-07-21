import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { ArrowLeft, Plus, Trash2, ShieldAlert, Sparkles, Image as ImageIcon, Check, Loader2 } from 'lucide-react';

const ProductForm = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!productId;

  // Form State
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [brand, setBrand] = useState('Boron Trends');
  const [categoryId, setCategoryId] = useState('');
  const [subcategoryId, setSubcategoryId] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [discountPercentage, setDiscountPercentage] = useState('');
  const [material, setMaterial] = useState('');
  const [fit, setFit] = useState('');
  const [pattern, setPattern] = useState('');
  const [sleeveType, setSleeveType] = useState('');
  const [neckType, setNeckType] = useState('');
  const [occasion, setOccasion] = useState('');
  const [careInstructions, setCareInstructions] = useState('');
  
  // Flags & Status
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);
  const [status, setStatus] = useState('DRAFT');

  // Deployed images from database
  const [uploadedImages, setUploadedImages] = useState([]);

  // Local files selected for upload
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [tempPreviews, setTempPreviews] = useState([]); // List of { file, previewUrl }

  // Variants state
  const [variants, setVariants] = useState([]); // List of { id, sku, color, size, stock, status }
  
  // Helper for generating variants
  const [colorInput, setColorInput] = useState('');
  const [selectedSizes, setSelectedSizes] = useState({
    S: false, M: false, L: false, XL: false, XXL: false
  });

  // DB options
  const [categories, setCategories] = useState([]);
  const [subcategories, setSubcategories] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');

  // Fetch initial dropdown categories
  useEffect(() => {
    const loadOptions = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data);
      } catch (err) {
        console.error('Failed to load categories options:', err);
      }
    };
    loadOptions();
  }, []);

  // Sync subcategories dropdown
  useEffect(() => {
    if (categoryId) {
      const selectedCat = categories.find(cat => cat.id === categoryId);
      setSubcategories(selectedCat?.subcategories || []);
    } else {
      setSubcategories([]);
    }
  }, [categoryId, categories]);

  // Fetch product data if in Edit Mode
  useEffect(() => {
    const loadProductData = async () => {
      if (!isEditMode) {
        setLoading(false);
        return;
      }
      try {
        const response = await api.get(`/products/${productId}`);
        const p = response.data;
        setName(p.name);
        setSku(p.sku);
        setShortDescription(p.shortDescription || '');
        setFullDescription(p.fullDescription || '');
        setBrand(p.brand || 'Boron Trends');
        setCategoryId(p.categoryId);
        setSubcategoryId(p.subcategoryId || '');
        setOriginalPrice(p.originalPrice.toString());
        setSellingPrice(p.sellingPrice.toString());
        setDiscountPercentage(p.discountPercentage?.toString() || '');
        setMaterial(p.material || '');
        setFit(p.fit || '');
        setPattern(p.pattern || '');
        setSleeveType(p.sleeveType || '');
        setNeckType(p.neckType || '');
        setOccasion(p.occasion || '');
        setCareInstructions(p.careInstructions || '');
        setIsFeatured(p.isFeatured);
        setIsTrending(p.isTrending);
        setIsBestSeller(p.isBestSeller);
        setIsNewArrival(p.isNewArrival);
        setStatus(p.status);
        
        // Deployed images from DB
        setUploadedImages(p.images || []);
        
        // Variants
        setVariants(p.variants || []);
      } catch (err) {
        setError('Failed to load product details.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    loadProductData();
  }, [productId, isEditMode]);

  // Auto-calculate discount percentage helper
  useEffect(() => {
    if (originalPrice && sellingPrice) {
      const orig = parseFloat(originalPrice);
      const sell = parseFloat(sellingPrice);
      if (orig > sell && orig > 0) {
        const pct = Math.round(((orig - sell) / orig) * 100);
        setDiscountPercentage(pct.toString());
      } else {
        setDiscountPercentage('0');
      }
    }
  }, [originalPrice, sellingPrice]);

  // Handle local file picking
  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Size and validation checks
    const validFiles = [];
    const previews = [];
    
    for (const file of files) {
      if (file.size > 5 * 1024 * 1024) {
        alert(`File ${file.name} exceeds the 5MB size limit.`);
        continue;
      }
      if (!['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type)) {
        alert(`File ${file.name} has an unsupported format. Only JPEG, PNG, and WEBP are allowed.`);
        continue;
      }
      validFiles.push(file);
      previews.push({
        file,
        previewUrl: URL.createObjectURL(file)
      });
    }

    if (uploadedImages.length + selectedFiles.length + validFiles.length > 8) {
      alert('Maximum 8 images allowed per product.');
      return;
    }

    setSelectedFiles([...selectedFiles, ...validFiles]);
    setTempPreviews([...tempPreviews, ...previews]);
  };

  // Remove local file before uploading
  const handleRemoveTempPreview = (index) => {
    const previewToRemove = tempPreviews[index];
    URL.revokeObjectURL(previewToRemove.previewUrl); // Clean memory

    setSelectedFiles(selectedFiles.filter((_, i) => i !== index));
    setTempPreviews(tempPreviews.filter((_, i) => i !== index));
  };

  // Immediate upload of new images (Edit mode only)
  const handleUploadImagesImmediately = async () => {
    if (selectedFiles.length === 0) return;
    setUploadingImage(true);
    try {
      const formData = new FormData();
      selectedFiles.forEach(file => {
        formData.append('images', file);
      });

      const response = await api.post(`/products/${productId}/images`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUploadedImages([...uploadedImages, ...response.data.images]);
      
      // Clean temp previews
      tempPreviews.forEach(p => URL.revokeObjectURL(p.previewUrl));
      setSelectedFiles([]);
      setTempPreviews([]);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || 'Failed to upload images.');
    } finally {
      setUploadingImage(false);
    }
  };

  // Immediate delete of image from DB/Cloud
  const handleDeleteUploadedImage = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return;
    try {
      await api.delete(`/products/${productId}/images/${imageId}`);
      setUploadedImages(uploadedImages.filter(img => img.id !== imageId));
    } catch (err) {
      console.error(err);
      alert('Failed to delete image.');
    }
  };

  // Set primary image
  const handleSetPrimaryImage = async (imageId) => {
    try {
      await api.patch(`/products/${productId}/images/${imageId}/primary`);
      setUploadedImages(uploadedImages.map(img => ({
        ...img,
        isPrimary: img.id === imageId
      })));
    } catch (err) {
      console.error(err);
      alert('Failed to configure primary image.');
    }
  };

  // Variants Generator Helper
  const handleGenerateVariants = () => {
    if (!colorInput.trim()) {
      alert('Please enter at least one color (e.g. Black, Navy Blue)');
      return;
    }

    const sizes = Object.keys(selectedSizes).filter(size => selectedSizes[size]);
    if (sizes.length === 0) {
      alert('Please select at least one size.');
      return;
    }

    const colors = colorInput.split(',').map(c => c.trim()).filter(Boolean);
    const newGenerated = [];

    colors.forEach(color => {
      sizes.forEach(size => {
        const comboSku = `${sku || 'BT'}-${color.toUpperCase().slice(0, 3)}-${size}`;
        const exists = variants.find(v => v.color.toLowerCase() === color.toLowerCase() && v.size === size);
        if (!exists) {
          newGenerated.push({
            sku: comboSku,
            color,
            size,
            stock: 0,
            status: 'ACTIVE'
          });
        }
      });
    });

    setVariants([...variants, ...newGenerated]);
    setColorInput('');
    setSelectedSizes({ S: false, M: false, L: false, XL: false, XXL: false });
  };

  const handleRemoveVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleVariantStockChange = (index, value) => {
    const updated = [...variants];
    updated[index].stock = parseInt(value) || 0;
    setVariants(updated);
  };

  const handleVariantSkuChange = (index, value) => {
    const updated = [...variants];
    updated[index].sku = value;
    setVariants(updated);
  };

  // Submit Product Form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitLoading(true);

    if (!name || !sku || !categoryId || !originalPrice || !sellingPrice) {
      setError('Please fill out all required fields.');
      setSubmitLoading(false);
      return;
    }

    if (!isEditMode && selectedFiles.length === 0) {
      setError('At least one product image file is required.');
      setSubmitLoading(false);
      return;
    }

    if (variants.length === 0) {
      setError('Please configure at least one variant size/color for the product.');
      setSubmitLoading(false);
      return;
    }

    const payload = {
      name,
      sku,
      shortDescription,
      fullDescription,
      brand,
      categoryId,
      subcategoryId: subcategoryId || undefined,
      originalPrice,
      sellingPrice,
      discountPercentage,
      material,
      fit,
      pattern,
      sleeveType,
      neckType,
      occasion,
      careInstructions,
      isFeatured,
      isTrending,
      isBestSeller,
      isNewArrival,
      status,
      variants
    };

    try {
      let activeProductId = productId;
      
      if (isEditMode) {
        // Update product details
        await api.patch(`/products/${productId}`, payload);
      } else {
        // Create product
        const response = await api.post('/products', payload);
        activeProductId = response.data.id;
      }

      // If there are files to upload, send them in a multipart request
      if (selectedFiles.length > 0) {
        const formData = new FormData();
        selectedFiles.forEach(file => {
          formData.append('images', file);
        });

        await api.post(`/products/${activeProductId}/images`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        });
      }

      // Clean temp memory URLs
      tempPreviews.forEach(p => URL.revokeObjectURL(p.previewUrl));

      navigate('/products');
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Something went wrong. Please check fields.');
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header section */}
      <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
        <Link to="/products" className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-650 hover:bg-gray-50">
          <ArrowLeft size={16} />
        </Link>
        <div>
          <h2 className="text-lg font-bold text-gray-800">
            {isEditMode ? 'Edit Product Details' : 'Create New Product'}
          </h2>
          <p className="text-3xs font-semibold text-gray-450 uppercase tracking-wider mt-0.5">
            {isEditMode ? 'Modify catalog settings' : 'Add styles to store collection'}
          </p>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-650">
          <ShieldAlert size={16} className="flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Main Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Basic Details, Pricing, Variants */}
        <div className="lg:col-span-2 space-y-6">
          {/* General Information Card */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-2">Basic Details</h3>
            
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Product Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Premium Oversized Black T-Shirt"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Product Master SKU *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. BT-TSH-001"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Brand Name</label>
                <input
                  type="text"
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Category *</label>
                <select
                  required
                  value={categoryId}
                  onChange={(e) => {
                    setCategoryId(e.target.value);
                    setSubcategoryId('');
                  }}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                >
                  <option value="">Select Category</option>
                  {categories.map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Subcategory</label>
                <select
                  value={subcategoryId}
                  onChange={(e) => setSubcategoryId(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                  disabled={!categoryId}
                >
                  <option value="">Select Subcategory</option>
                  {subcategories.map(sub => (
                    <option key={sub.id} value={sub.id}>{sub.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Short Description</label>
              <textarea
                rows={2}
                placeholder="Brief summaries showing on listing pages..."
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Full Description</label>
              <textarea
                rows={4}
                placeholder="Provide detailed material info, sizing advice, etc..."
                value={fullDescription}
                onChange={(e) => setFullDescription(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Pricing settings */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-2">Pricing Setup</h3>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Original Price (M.R.P.) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="₹1299"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Selling Price (Discounted) *</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="0.01"
                  placeholder="₹899"
                  value={sellingPrice}
                  onChange={(e) => setSellingPrice(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Discount % (Auto Calculated)</label>
                <input
                  type="text"
                  disabled
                  value={discountPercentage ? `${discountPercentage}%` : '0%'}
                  className="w-full rounded-lg border border-gray-100 bg-gray-50 p-2.5 text-xs text-gray-500 font-bold focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Product Variant Combinations Matrix */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider">Product Variant Matrix *</h3>
              <span className="text-2xs font-medium text-amber-600">{variants.length} active combinations</span>
            </div>

            {/* Matrix Quick Builder Section */}
            <div className="rounded-lg border border-amber-100 bg-amber-50/10 p-4 space-y-3">
              <span className="text-2xs font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles size={14} /> Variant Combinator Builder
              </span>
              
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="text-3xs font-semibold text-gray-450 uppercase block mb-1">Colors (Comma Separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Black, White, Maroon"
                    value={colorInput}
                    onChange={(e) => setColorInput(e.target.value)}
                    className="w-full rounded border border-gray-200 bg-white p-2 text-xs text-gray-705 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-3xs font-semibold text-gray-450 uppercase block mb-1.5">Target Sizes</label>
                  <div className="flex flex-wrap gap-3">
                    {['S', 'M', 'L', 'XL', 'XXL'].map((size) => (
                      <label key={size} className="inline-flex items-center gap-1 text-xs text-gray-750 select-none cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedSizes[size]}
                          onChange={(e) => setSelectedSizes({ ...selectedSizes, [size]: e.target.checked })}
                          className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                        />
                        {size}
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGenerateVariants}
                className="mt-2 rounded bg-amber-600 px-3 py-1.5 text-2xs font-semibold text-white hover:bg-amber-500"
              >
                Generate Variant Combinations
              </button>
            </div>

            {/* Variant Rows Table */}
            {variants.length > 0 && (
              <div className="overflow-x-auto rounded-lg border border-gray-100 mt-4">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50 font-semibold text-gray-500">
                      <th className="px-4 py-2.5">Variant SKU</th>
                      <th className="px-4 py-2.5">Color</th>
                      <th className="px-4 py-2.5">Size</th>
                      <th className="px-4 py-2.5 w-28">Stock Level</th>
                      <th className="px-4 py-2.5 text-right w-16">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 text-gray-700">
                    {variants.map((v, idx) => (
                      <tr key={idx} className="hover:bg-gray-50/50">
                        <td className="px-4 py-1.5">
                          <input
                            type="text"
                            required
                            value={v.sku}
                            onChange={(e) => handleVariantSkuChange(idx, e.target.value)}
                            className="w-full rounded border border-gray-200 bg-white p-1 text-2xs focus:border-amber-500 focus:outline-none"
                          />
                        </td>
                        <td className="px-4 py-1.5 font-semibold text-gray-800">{v.color}</td>
                        <td className="px-4 py-1.5 font-bold text-gray-950">{v.size}</td>
                        <td className="px-4 py-1.5">
                          <input
                            type="number"
                            required
                            min="0"
                            value={v.stock}
                            onChange={(e) => handleVariantStockChange(idx, e.target.value)}
                            className="w-full rounded border border-gray-200 bg-white p-1 text-2xs focus:border-amber-500 focus:outline-none"
                          />
                        </td>
                        <td className="px-4 py-1.5 text-right">
                          <button
                            type="button"
                            onClick={() => handleRemoveVariant(idx)}
                            className="text-rose-500 hover:text-rose-750 p-1 rounded hover:bg-rose-50"
                          >
                            <Trash2 size={13} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Image File Selector, Flags, Status */}
        <div className="space-y-6">
          {/* Status & Flag Settings */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-2">Publish Settings</h3>
            
            <div>
              <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Catalog Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
              >
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active (Live to Store)</option>
                <option value="INACTIVE">Inactive (Archived)</option>
              </select>
            </div>

            {/* Showcase Flags */}
            <div className="border-t border-gray-100 pt-3 space-y-2">
              <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1.5">Showcase Badges</label>
              
              <label className="flex items-center gap-2 text-xs text-gray-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                Featured Collection
              </label>

              <label className="flex items-center gap-2 text-xs text-gray-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={isTrending}
                  onChange={(e) => setIsTrending(e.target.checked)}
                  className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                Trending Item
              </label>

              <label className="flex items-center gap-2 text-xs text-gray-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={isBestSeller}
                  onChange={(e) => setIsBestSeller(e.target.checked)}
                  className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                Best Seller
              </label>

              <label className="flex items-center gap-2 text-xs text-gray-700 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={isNewArrival}
                  onChange={(e) => setIsNewArrival(e.target.checked)}
                  className="rounded border-gray-300 text-amber-600 focus:ring-amber-500"
                />
                New Arrival
              </label>
            </div>
          </div>

          {/* Product Image FILE Selector */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-2">Product Images</h3>

            {/* Deployed Images list */}
            {uploadedImages.length > 0 && (
              <div className="space-y-2">
                <span className="text-3xs font-semibold text-gray-400 uppercase tracking-wider">Cloud Uploaded Photos</span>
                <div className="grid grid-cols-4 gap-2">
                  {uploadedImages.map((img) => (
                    <div key={img.id} className="relative aspect-square rounded-lg border border-gray-100 overflow-hidden group">
                      <img src={img.url} alt="Uploaded preview" className="h-full w-full object-cover" />
                      
                      {/* Control Panel */}
                      <div className="absolute inset-0 bg-black/60 flex flex-col gap-1 items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          type="button"
                          onClick={() => handleSetPrimaryImage(img.id)}
                          className={`p-1 rounded text-white ${img.isPrimary ? 'bg-amber-600' : 'bg-slate-700 hover:bg-slate-600'}`}
                          title="Set Primary"
                        >
                          <Check size={11} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUploadedImage(img.id)}
                          className="p-1 rounded bg-rose-600 text-white hover:bg-rose-750"
                          title="Delete image"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                      
                      {img.isPrimary && (
                        <span className="absolute bottom-1 left-1 bg-amber-600 text-white text-4xs font-semibold px-1 py-0.5 rounded">
                          Primary
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Temporary Local Previews */}
            {tempPreviews.length > 0 && (
              <div className="space-y-2 border-t border-gray-100 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-3xs font-semibold text-amber-600 uppercase tracking-wider">Ready to Upload</span>
                  {isEditMode && (
                    <button
                      type="button"
                      disabled={uploadingImage}
                      onClick={handleUploadImagesImmediately}
                      className="text-3xs font-bold text-white bg-amber-600 hover:bg-amber-500 rounded px-2 py-1 flex items-center gap-1"
                    >
                      {uploadingImage && <Loader2 size={10} className="animate-spin" />}
                      Upload Now
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {tempPreviews.map((p, idx) => (
                    <div key={idx} className="relative aspect-square rounded-lg border border-amber-250 overflow-hidden group">
                      <img src={p.previewUrl} alt="Local preview" className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemoveTempPreview(idx)}
                        className="absolute top-1 right-1 p-0.5 rounded bg-rose-600 text-white hover:bg-rose-750"
                        title="Remove selection"
                      >
                        <Trash2 size={10} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Choose files button */}
            <div className="border-t border-gray-100 pt-3">
              <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-250 rounded-lg py-6 cursor-pointer hover:bg-gray-50/60 transition-colors">
                <ImageIcon className="text-gray-400 mb-1" size={24} />
                <span className="text-xs font-semibold text-gray-700">Choose Photos</span>
                <span className="text-3xs text-gray-400 mt-0.5">JPEG, PNG, WEBP up to 5MB (Max 8)</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp,image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Technical Specifications */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-855 uppercase tracking-wider mb-2">Fashion Details</h3>
            
            <div className="space-y-3">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Fabric / Material</label>
                <input
                  type="text"
                  placeholder="e.g. 100% Combed Cotton"
                  value={material}
                  onChange={(e) => setMaterial(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Fit / Cut</label>
                <input
                  type="text"
                  placeholder="e.g. Oversized Fit"
                  value={fit}
                  onChange={(e) => setFit(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Pattern</label>
                  <input
                    type="text"
                    placeholder="Solid"
                    value={pattern}
                    onChange={(e) => setPattern(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-750 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Sleeve Type</label>
                  <input
                    type="text"
                    placeholder="Half Sleeves"
                    value={sleeveType}
                    onChange={(e) => setSleeveType(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-750 focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Neck Type</label>
                  <input
                    type="text"
                    placeholder="Crew Neck"
                    value={neckType}
                    onChange={(e) => setNeckType(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Occasion</label>
                  <input
                    type="text"
                    placeholder="Casual"
                    value={occasion}
                    onChange={(e) => setOccasion(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-700 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Wash Care Instructions</label>
                <input
                  type="text"
                  placeholder="Machine wash cold inside out..."
                  value={careInstructions}
                  onChange={(e) => setCareInstructions(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2 text-xs text-gray-750 focus:border-amber-500"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-2">
            <Link
              to="/products"
              className="flex-1 rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 py-3 text-center text-xs font-semibold transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitLoading}
              className="flex-1 rounded-lg bg-amber-600 text-white hover:bg-amber-500 py-3 text-center text-xs font-semibold transition-colors shadow-md shadow-amber-600/10"
            >
              {submitLoading ? (
                <div className="h-4 w-4 border-2 border-white border-t-transparent animate-spin mx-auto rounded-full" />
              ) : isEditMode ? (
                'Save Changes'
              ) : (
                'Publish Product'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default ProductForm;
