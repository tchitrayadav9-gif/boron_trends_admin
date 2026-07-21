import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import api from '../utils/api';
import { 
  TrendingUp, 
  ShoppingBag, 
  MapPin, 
  Shirt, 
  IndianRupee, 
  Percent, 
  Award,
  Calendar,
  Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  BarChart, 
  Bar, 
  Cell, 
  PieChart, 
  Pie, 
  Legend 
} from 'recharts';

const Analytics = () => {
  const routerLocation = useLocation();
  
  // Set active tab based on active path
  const getTabFromPath = (path) => {
    if (path.includes('/revenue')) return 'revenue';
    if (path.includes('/locations')) return 'locations';
    return 'orders'; // Default `/analytics`
  };

  const [activeTab, setActiveTab] = useState(getTabFromPath(routerLocation.pathname));
  const [revenueRange, setRevenueRange] = useState('30days'); // '7days', '30days', 'thisyear'

  // Data states
  const [revenueData, setRevenueData] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [productData, setProductData] = useState(null);
  const [locationData, setLocationData] = useState([]);
  
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [revRes, orderRes, prodRes, locRes] = await Promise.all([
        api.get(`/analytics/revenue?range=${revenueRange}`),
        api.get('/analytics/orders'),
        api.get('/analytics/products'),
        api.get('/analytics/locations')
      ]);
      setRevenueData(revRes.data);
      setOrderData(orderRes.data);
      setProductData(prodRes.data);
      setLocationData(locRes.data);
    } catch (error) {
      console.error('Error fetching analytics details:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [revenueRange]);

  // Sync tab state with router path changes
  useEffect(() => {
    setActiveTab(getTabFromPath(routerLocation.pathname));
  }, [routerLocation]);

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
      </div>
    );
  }

  // Prepping charts data colors
  const COLORS = ['#d97706', '#3b82f6', '#10b981', '#8b5cf6', '#6366f1', '#f43f5e', '#ec4899', '#14b8a6'];

  return (
    <div className="space-y-6">
      {/* Tab select header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-250 pb-1">
        <div className="flex border-b border-transparent">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex items-center gap-1.5 border-b-2 px-5 py-3 text-sm font-semibold transition-all ${
              activeTab === 'orders'
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <ShoppingBag size={16} /> Order Metrics
          </button>
          <button
            onClick={() => setActiveTab('revenue')}
            className={`flex items-center gap-1.5 border-b-2 px-5 py-3 text-sm font-semibold transition-all ${
              activeTab === 'revenue'
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <IndianRupee size={16} /> Revenue Dashboard
          </button>
          <button
            onClick={() => setActiveTab('locations')}
            className={`flex items-center gap-1.5 border-b-2 px-5 py-3 text-sm font-semibold transition-all ${
              activeTab === 'locations'
                ? 'border-amber-600 text-amber-600'
                : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            <MapPin size={16} /> Geolocation Summary
          </button>
        </div>
      </div>

      {/* TAB 1: ORDER METRICS */}
      {activeTab === 'orders' && orderData && (
        <div className="space-y-6">
          {/* Order Cards Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-400 uppercase tracking-wider">Average Invoice Value</span>
              <h3 className="text-2xl font-bold text-gray-800 tracking-tight mt-1">
                ₹{orderData.averageOrderValue.toLocaleString('en-IN', { maximumFractionDigits: 2 })}
              </h3>
              <p className="text-3xs text-gray-450 mt-1.5 font-medium">Delivered transactions average</p>
            </div>
            
            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-450 uppercase tracking-wider">Fulfillment Rate</span>
              <h3 className="text-2xl font-bold text-emerald-600 tracking-tight mt-1">
                {orderData.deliveryCompletionRate.toFixed(1)}%
              </h3>
              <p className="text-3xs text-gray-400 mt-1.5 font-medium">Completed delivery orders ratio</p>
            </div>

            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-450 uppercase tracking-wider">Cancellation Rate</span>
              <h3 className="text-2xl font-bold text-rose-600 tracking-tight mt-1">
                {orderData.cancellationRate.toFixed(1)}%
              </h3>
              <p className="text-3xs text-gray-400 mt-1.5 font-medium">Admin rejected & client cancels</p>
            </div>

            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-450 uppercase tracking-wider">Total Active Products</span>
              <h3 className="text-2xl font-bold text-indigo-600 tracking-tight mt-1">
                {productData?.totalProductCount || 0} styles
              </h3>
              <p className="text-3xs text-gray-400 mt-1.5 font-medium">Available catalog items</p>
            </div>
          </div>

          {/* Orders by Day chart */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Orders Volumetric Trend (Last 30 Days)</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={orderData.dailyStats} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="date" stroke="#9ca3af" fontSize={10} tickLine={false} tickFormatter={(str) => str.slice(-5)} />
                  <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                  <Tooltip labelFormatter={(label) => `Date: ${label}`} formatter={(value) => [value, 'Orders placed']} />
                  <Bar dataKey="count" fill="#d97706" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: REVENUE DASHBOARD */}
      {activeTab === 'revenue' && revenueData && (
        <div className="space-y-6">
          {/* Filters Range */}
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-150 shadow-sm">
            <span className="text-xs font-semibold text-gray-650 uppercase tracking-wider flex items-center gap-1.5">
              <Calendar size={15} className="text-gray-400" /> Filter Range
            </span>
            <div className="flex gap-1.5 text-2xs font-bold">
              {['7days', '30days', 'thisyear'].map((rangeOption) => (
                <button
                  key={rangeOption}
                  onClick={() => setRevenueRange(rangeOption)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors ${
                    revenueRange === rangeOption
                      ? 'bg-amber-600 border-amber-600 text-white shadow-sm'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {rangeOption === '7days' ? 'Last 7 Days' : rangeOption === '30days' ? 'Last 30 Days' : 'This Year (Months)'}
                </button>
              ))}
            </div>
          </div>

          {/* Revenue KPI Summary Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-400 uppercase tracking-wider">Delivered Revenue (Total)</span>
              <h3 className="text-2xl font-bold text-gray-800 tracking-tight mt-1">
                ₹{revenueData.totalDeliveredRevenue.toLocaleString('en-IN')}
              </h3>
            </div>
            
            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-450 uppercase tracking-wider">Today's Revenue</span>
              <h3 className="text-2xl font-bold text-emerald-600 tracking-tight mt-1">
                ₹{revenueData.todayRevenue.toLocaleString('en-IN')}
              </h3>
            </div>

            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-450 uppercase tracking-wider">Weekly Revenue</span>
              <h3 className="text-2xl font-bold text-indigo-600 tracking-tight mt-1">
                ₹{revenueData.weeklyRevenue.toLocaleString('en-IN')}
              </h3>
            </div>

            <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
              <span className="text-2xs font-semibold text-gray-450 uppercase tracking-wider">Monthly Revenue</span>
              <h3 className="text-2xl font-bold text-blue-600 tracking-tight mt-1">
                ₹{revenueData.monthlyRevenue.toLocaleString('en-IN')}
              </h3>
            </div>
          </div>

          {/* Revenue line/area chart */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-4">Delivered Revenue Growth</h3>
            <div className="h-80">
              {revenueData.chartData.length === 0 ? (
                <div className="flex h-full items-center justify-center text-xs text-gray-400">
                  No delivered transactions logged in this timeframe.
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={revenueData.chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorAnalyticsRevenue" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                    <XAxis dataKey="label" stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} />
                    <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Revenue']} />
                    <Area type="monotone" dataKey="revenue" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorAnalyticsRevenue)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Bottom Grid: Best Sellers & Category splits */}
          {productData && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Best Selling Styles Table */}
              <div className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
                <div className="border-b border-gray-100 px-5 py-4 flex items-center gap-2">
                  <Award size={16} className="text-amber-600" />
                  <h3 className="text-sm font-bold text-gray-800">Best Selling Styles</h3>
                </div>
                <div className="overflow-x-auto text-xs">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-gray-100 bg-gray-50/60 font-semibold text-gray-500">
                        <th className="px-5 py-3">Style SKU</th>
                        <th className="px-5 py-3">Units Sold</th>
                        <th className="px-5 py-3">Total Sales Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700">
                      {productData.bestSellers.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-8 text-center text-gray-400">No sales recorded yet.</td>
                        </tr>
                      ) : (
                        productData.bestSellers.map((prod) => (
                          <tr key={prod.productId} className="hover:bg-gray-50/40">
                            <td className="px-5 py-3">
                              <div>
                                <p className="font-bold text-gray-900">{prod.name}</p>
                                <p className="text-3xs text-gray-405 mt-0.5">{prod.sku}</p>
                              </div>
                            </td>
                            <td className="px-5 py-3 font-semibold text-slate-800">{prod.unitsSold} units</td>
                            <td className="px-5 py-3 font-bold text-gray-900">₹{prod.revenue.toLocaleString('en-IN')}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Category split donut chart */}
              <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm flex flex-col justify-between">
                <div className="flex items-center gap-2 mb-4">
                  <Layers size={16} className="text-amber-600" />
                  <h3 className="text-sm font-bold text-gray-800">Sales Contribution by Category</h3>
                </div>
                
                {productData.categoryContribution.length === 0 ? (
                  <div className="flex h-56 items-center justify-center text-gray-400 text-xs">
                    No sales categorized.
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center">
                    <div className="h-44 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={productData.categoryContribution}
                            cx="50%"
                            cy="50%"
                            innerRadius={40}
                            outerRadius={60}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {productData.categoryContribution.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`₹${value.toLocaleString()}`, 'Sales']} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    
                    <div className="flex flex-wrap justify-center gap-x-3 gap-y-1.5 mt-2 text-3xs font-semibold text-gray-650">
                      {productData.categoryContribution.map((entry, index) => (
                        <span key={entry.name} className="flex items-center gap-1">
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                          {entry.name} (₹{entry.value.toLocaleString()})
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GEOLOCATION SUMMARY */}
      {activeTab === 'locations' && (
        <div className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
          <div className="border-b border-gray-100 px-5 py-4 flex items-center gap-2">
            <MapPin size={16} className="text-amber-600" />
            <h3 className="text-sm font-bold text-gray-800">Orders Distribution by Geographic Cities</h3>
          </div>
          
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/60 font-semibold text-gray-500">
                  <th className="px-5 py-3.5">City Name</th>
                  <th className="px-5 py-3.5">District / Region</th>
                  <th className="px-5 py-3.5">State Province</th>
                  <th className="px-5 py-3.5">Total Orders placed</th>
                  <th className="px-5 py-3.5">Completed Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-gray-700">
                {locationData.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-gray-400">
                      No customer addresses logged in orders.
                    </td>
                  </tr>
                ) : (
                  locationData.map((loc, idx) => (
                    <tr key={idx} className="hover:bg-gray-50/40">
                      <td className="px-5 py-3.5 font-bold text-gray-900">{loc.city}</td>
                      <td className="px-5 py-3.5 font-medium text-gray-700">{loc.district}</td>
                      <td className="px-5 py-3.5 text-gray-500">{loc.state}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">{loc.ordersCount} completed orders</td>
                      <td className="px-5 py-3.5 font-bold text-gray-900">₹{loc.revenue.toLocaleString('en-IN')}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analytics;
