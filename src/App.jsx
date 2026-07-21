import React, { useState } from 'react';
import { Routes, Route, Navigate, Outlet, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Pages imports
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Orders from './pages/Orders';
import OrderDetails from './pages/OrderDetails';
import Products from './pages/Products';
import ProductForm from './pages/ProductForm';
import Categories from './pages/Categories';
import Inventory from './pages/Inventory';
import Customers from './pages/Customers';
import Analytics from './pages/Analytics';
import StoreSettings from './pages/StoreSettings';
import Profile from './pages/Profile';

const AdminLayout = () => {
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const getPageTitle = (pathname) => {
    if (pathname.includes('/orders/')) return 'Order Detail Verification';
    if (pathname.includes('/orders')) return 'Order Operations';
    if (pathname.includes('/products/new')) return 'New Product Setup';
    if (pathname.includes('/products/') && pathname.includes('/edit')) return 'Edit Product Details';
    if (pathname.includes('/products')) return 'Style Catalog';
    if (pathname.includes('/categories')) return 'Navigation Categories';
    if (pathname.includes('/inventory')) return 'Inventory Matrix';
    if (pathname.includes('/customers')) return 'Store Customers';
    if (pathname.includes('/revenue')) return 'Revenue Analytics';
    if (pathname.includes('/analytics')) return 'Performance Analytics';
    if (pathname.includes('/locations')) return 'Geolocation Analytics';
    if (pathname.includes('/store-settings')) return 'Store Profile & Settings';
    if (pathname.includes('/profile')) return 'My Admin Profile';
    return 'Dashboard Overview';
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-sans antialiased text-gray-700">
      <Sidebar 
        isOpen={sidebarOpen} 
        toggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        mobileOpen={mobileSidebarOpen}
        closeMobile={() => setMobileSidebarOpen(false)}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <Header 
          toggleMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)} 
          title={getPageTitle(location.pathname)}
        />
        <main className="flex-1 overflow-y-auto bg-gray-50/50 p-4 md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

const App = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Unprotected Login page */}
        <Route path="/admin/login" element={<Login />} />

        {/* Protected Admin Routes */}
        <Route 
          path="/" 
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="orders" element={<Orders />} />
          <Route path="orders/:orderId" element={<OrderDetails />} />
          <Route path="products" element={<Products />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:productId/edit" element={<ProductForm />} />
          <Route path="categories" element={<Categories />} />
          <Route path="inventory" element={<Inventory />} />
          <Route path="customers" element={<Customers />} />
          <Route path="analytics" element={<Analytics />} />
          <Route path="revenue" element={<Analytics />} />
          <Route path="locations" element={<Analytics />} />
          <Route path="store-settings" element={<StoreSettings />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        {/* Wildcard Catchall redirect */}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AuthProvider>
  );
};

export default App;
