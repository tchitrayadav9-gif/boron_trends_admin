import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, ShieldAlert, KeyRound, Save, Mail, Phone, Calendar } from 'lucide-react';

const Profile = () => {
  const { admin, changePassword } = useAuth();

  // Change Password form state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [error, setError] = useState('');

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    const result = await changePassword(currentPassword, newPassword);
    setLoading(false);

    if (result.success) {
      setToast({ type: 'success', message: 'Password changed successfully.' });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      setError(result.message);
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
      <div className="border-b border-gray-100 pb-4">
        <h2 className="text-lg font-bold text-gray-800">My Admin Profile</h2>
        <p className="text-3xs font-semibold text-gray-450 uppercase tracking-wider mt-0.5">
          Manage secure profile sessions and credentials
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Column: Profile details */}
        <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-amber-500 font-bold text-lg text-white">
              {admin?.email.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h4 className="text-sm font-bold text-gray-900">Administrator Details</h4>
              <span className="mt-0.5 inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-3xs font-semibold text-amber-600 border border-amber-100">
                {admin?.role.replace('_', ' ')}
              </span>
            </div>
          </div>

          <div className="space-y-3.5 text-xs text-gray-650 border-t border-gray-100 pt-4">
            <div className="flex items-center gap-2.5">
              <Mail size={15} className="text-gray-400" />
              <span>Email: <strong>{admin?.email}</strong></span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone size={15} className="text-gray-400" />
              <span>Mobile: <strong>{admin?.mobileNumber}</strong></span>
            </div>
            <div className="flex items-center gap-2.5 border-t border-gray-100 pt-3 text-slate-500">
              <Calendar size={15} className="text-gray-400" />
              <span>Last Login: {admin?.lastLoginAt ? new Date(admin.lastLoginAt).toLocaleString('en-IN') : 'Just now'}</span>
            </div>
          </div>
        </div>

        {/* Right Columns: Change Password Form */}
        <div className="lg:col-span-2 rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
          <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-gray-100 pb-2">
            <KeyRound size={15} className="text-amber-600" /> Change Security Password
          </h3>

          {error && (
            <div className="flex items-center gap-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 p-3.5 text-xs text-rose-600 mb-4">
              <ShieldAlert size={16} className="flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handlePasswordSubmit} className="space-y-4 text-xs">
            <div>
              <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Current Password</label>
              <input
                type="password"
                required
                placeholder="Enter current password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">New Password</label>
                <input
                  type="password"
                  required
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Confirm New Password</label>
                <input
                  type="password"
                  required
                  placeholder="Repeat new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-gray-100 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white px-5 py-2.5 text-xs font-semibold shadow-md shadow-amber-600/10"
              >
                {loading ? (
                  <div className="h-4 w-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
                ) : (
                  <>
                    <Save size={14} /> Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
