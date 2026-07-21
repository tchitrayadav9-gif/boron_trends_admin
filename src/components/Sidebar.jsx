import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Shirt, 
  Tags, 
  Package, 
  Users, 
  BarChart3, 
  IndianRupee, 
  MapPin, 
  Settings, 
  User, 
  LogOut, 
  ChevronLeft, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';

const Sidebar = ({ isOpen, toggleSidebar, mobileOpen, closeMobile }) => {
  const { logout, admin } = useAuth();

  const navigationItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Orders', path: '/orders', icon: ShoppingCart },
    { name: 'Products', path: '/products', icon: Shirt },
    { name: 'Categories', path: '/categories', icon: Tags },
    { name: 'Inventory', path: '/inventory', icon: Package },
    { name: 'Customers', path: '/customers', icon: Users },
    { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    { name: 'Revenue', path: '/revenue', icon: IndianRupee },
    { name: 'Locations', path: '/locations', icon: MapPin },
    { name: 'Store Settings', path: '/store-settings', icon: Settings },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between border-r border-slate-800 bg-slate-900 text-slate-200">
      {/* Brand Logo Section */}
      <div>
        <div className="flex h-16 items-center justify-between px-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-tr from-amber-500 to-amber-600 font-bold text-white shadow-md shadow-amber-500/25">
              BT
            </div>
            {isOpen && (
              <span className="text-md font-bold tracking-wider text-white uppercase">
                Boron Trends
              </span>
            )}
          </div>
          {/* Collapse toggle (Desktop only) */}
          <button 
            onClick={toggleSidebar} 
            className="hidden md:flex h-6 w-6 items-center justify-center rounded-md border border-slate-700 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white"
          >
            {isOpen ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="mt-4 space-y-1 px-2">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={closeMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all group ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`
                }
                title={!isOpen ? item.name : undefined}
              >
                <Icon size={18} className="flex-shrink-0" />
                {isOpen && <span className="truncate">{item.name}</span>}
                {!isOpen && (
                  <div className="absolute left-16 z-55 ml-2 hidden rounded bg-slate-950 px-2 py-1 text-xs text-white opacity-0 group-hover:block group-hover:opacity-100 whitespace-nowrap pointer-events-none shadow-lg">
                    {item.name}
                  </div>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Admin details & Logout */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        {isOpen && admin && (
          <div className="mb-3 px-3 py-2 rounded-lg bg-slate-800/40 border border-slate-800/60">
            <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">Signed In As</p>
            <p className="text-sm font-medium text-white truncate">{admin.email}</p>
            <span className="mt-1 inline-flex items-center rounded-full bg-amber-500/10 px-2 py-0.5 text-2xs font-medium text-amber-500 border border-amber-500/20">
              {admin.role.replace('_', ' ')}
            </span>
          </div>
        )}
        <button
          onClick={logout}
          className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 transition-colors group relative"
          title={!isOpen ? 'Logout' : undefined}
        >
          <LogOut size={18} className="flex-shrink-0" />
          {isOpen && <span>Logout</span>}
          {!isOpen && (
            <div className="absolute left-16 z-55 ml-2 hidden rounded bg-slate-950 px-2 py-1 text-xs text-white opacity-0 group-hover:block group-hover:opacity-100 whitespace-nowrap pointer-events-none shadow-lg">
              Logout
            </div>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <div className={`hidden md:block h-screen flex-shrink-0 transition-all duration-300 ${isOpen ? 'w-64' : 'w-20'}`}>
        {sidebarContent}
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          {/* Overlay backdrop */}
          <div 
            onClick={closeMobile} 
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
          />
          {/* Sliding drawer */}
          <div className="relative flex w-64 max-w-xs flex-col bg-slate-900 shadow-2xl transition-transform transform duration-300">
            {sidebarContent}
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
