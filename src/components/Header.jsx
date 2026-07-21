import React, { useState } from 'react';
import { Menu, Bell, User, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Header = ({ toggleMobileSidebar, title }) => {
  const { admin, logout } = useAuth();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  
  // Mock notifications for alerts center
  const [notifications, setNotifications] = useState([
    { id: 1, type: 'order', title: 'New Order Received', message: 'Order BT-1001 requires acceptance.', read: false, time: '2 mins ago' },
    { id: 2, type: 'stock', title: 'Low Stock Alert', message: 'Black Oversized T-Shirt (L) has 5 left.', read: false, time: '1 hr ago' },
    { id: 3, type: 'stock', title: 'Out of Stock Alert', message: 'Black Oversized T-Shirt (XL) is empty.', read: true, time: '3 hrs ago' }
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-gray-200 bg-white px-4 shadow-sm">
      {/* Left side: Hamburger (mobile) and title */}
      <div className="flex items-center gap-3">
        <button
          onClick={toggleMobileSidebar}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-500 hover:bg-gray-50 md:hidden"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg font-bold text-gray-800 md:text-xl capitalize">
          {title || 'Dashboard'}
        </h1>
      </div>

      {/* Right side: Alerts Center & Admin Quick Actions */}
      <div className="flex items-center gap-4">
        {/* Notifications Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileDropdownOpen(false);
            }}
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            <Bell size={18} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-3xs font-semibold text-white shadow-sm animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Panel */}
          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-xl border border-gray-100 bg-white py-2 shadow-xl ring-1 ring-black/5">
              <div className="flex items-center justify-between border-b border-gray-100 px-4 pb-2">
                <span className="text-sm font-semibold text-gray-800">Notifications</span>
                {unreadCount > 0 && (
                  <button 
                    onClick={markAllAsRead} 
                    className="text-2xs font-medium text-amber-600 hover:text-amber-700"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-gray-400">No notifications</div>
                ) : (
                  notifications.map((notif) => (
                    <div 
                      key={notif.id} 
                      className={`flex gap-3 px-4 py-3 hover:bg-gray-50 border-b border-gray-55/60 last:border-b-0 ${!notif.read ? 'bg-amber-50/20' : ''}`}
                    >
                      <div className={`mt-0.5 flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full ${notif.type === 'stock' ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-500'}`}>
                        <ShieldAlert size={14} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs ${!notif.read ? 'font-semibold text-gray-900' : 'text-gray-700'}`}>{notif.title}</p>
                        <p className="text-2xs text-gray-500 truncate">{notif.message}</p>
                        <span className="text-3xs text-gray-400 font-medium block mt-1">{notif.time}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileDropdownOpen(!profileDropdownOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg border border-gray-200 p-1.5 pr-3 hover:bg-gray-50"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-amber-500 font-semibold text-white text-xs">
              {admin?.email.slice(0, 2).toUpperCase() || 'AD'}
            </div>
            <span className="hidden text-xs font-semibold text-gray-700 md:block truncate max-w-28">
              {admin?.email.split('@')[0]}
            </span>
          </button>

          {profileDropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-gray-100 bg-white py-1.5 shadow-xl ring-1 ring-black/5">
              <div className="px-4 py-2 border-b border-gray-100">
                <p className="text-xs font-semibold text-gray-400 tracking-wider uppercase">Account Status</p>
                <p className="text-sm font-semibold text-gray-800 truncate">{admin?.email}</p>
                <span className="mt-1 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-3xs font-medium text-emerald-600 border border-emerald-100">
                  {admin?.role.replace('_', ' ')}
                </span>
              </div>
              <Link
                to="/profile"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
              >
                <User size={14} />
                <span>My Profile</span>
              </Link>
              <Link
                to="/store-settings"
                onClick={() => setProfileDropdownOpen(false)}
                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 border-b border-gray-100"
              >
                <Settings size={14} />
                <span>Store Settings</span>
              </Link>
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-rose-500 hover:bg-rose-50"
              >
                <LogOut size={14} />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
