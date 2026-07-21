import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import { Settings, ShieldCheck, HelpCircle, Save, Phone, MapPin, Mail, Clock } from 'lucide-react';

const StoreSettings = () => {
  const [storeName, setStoreName] = useState('');
  const [storeMobile, setStoreMobile] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [storeAddress, setStoreAddress] = useState('');
  const [city, setCity] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [businessHours, setBusinessHours] = useState('');
  const [supportEmail, setSupportEmail] = useState('');

  const [loading, setLoading] = useState(true);
  const [saveLoading, setSaveLoading] = useState(false);
  const [toast, setToast] = useState(null);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/settings/store');
      const s = response.data;
      setStoreName(s.storeName);
      setStoreMobile(s.storeMobile);
      setWhatsappNumber(s.whatsappNumber);
      setStoreAddress(s.storeAddress);
      setCity(s.city);
      setDistrict(s.district);
      setState(s.state);
      setPinCode(s.pinCode);
      setBusinessHours(s.businessHours || '');
      setSupportEmail(s.supportEmail || '');
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      const payload = {
        storeName,
        storeMobile,
        whatsappNumber,
        storeAddress,
        city,
        district,
        state,
        pinCode,
        businessHours,
        supportEmail
      };
      await api.patch('/settings/store', payload);
      setToast({ type: 'success', message: 'Store settings updated successfully.' });
      fetchSettings();
    } catch (err) {
      console.error(err);
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to save settings.' });
    } finally {
      setSaveLoading(false);
    }
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
      </div>
    );
  }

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
        <h2 className="text-lg font-bold text-gray-800">Store Settings & Profile</h2>
        <p className="text-3xs font-semibold text-gray-450 uppercase tracking-wider mt-0.5">
          Configure physical coordinates and customer channels
        </p>
      </div>

      {/* Notice Banner */}
      <div className="rounded-xl border border-amber-100 bg-amber-50/15 p-4 text-xs text-amber-800 flex items-start gap-2.5">
        <ShieldCheck size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
        <div>
          <p className="font-bold">E-Commerce Sync Notice:</p>
          <p className="mt-0.5 text-gray-650 leading-relaxed">
            The store coordinates and WhatsApp order numbers configured below are fetched dynamically by the Customer Shopping Platform. Changing the WhatsApp number here will immediately redirect new order checkouts to the updated dispatcher number.
          </p>
        </div>
      </div>

      {/* Form Settings */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Basic Settings */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-2">Store Identity</h3>
            
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Store Name *</label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Support Email</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <Mail size={14} />
                  </div>
                  <input
                    type="email"
                    value={supportEmail}
                    onChange={(e) => setSupportEmail(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Store Mobile *</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <Phone size={14} />
                  </div>
                  <input
                    type="text"
                    required
                    value={storeMobile}
                    onChange={(e) => setStoreMobile(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-xs text-gray-700 focus:border-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1 flex items-center gap-1">
                  WhatsApp Ordering Number *
                  <span className="group relative cursor-help text-gray-350">
                    <HelpCircle size={12} />
                    <span className="absolute bottom-6 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform bg-slate-900 text-white text-3xs p-2 rounded shadow-lg whitespace-nowrap z-50">
                      Include country code (e.g. +91 79891 63216)
                    </span>
                  </span>
                </label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <MessageSquare size={14} className="text-emerald-500" />
                  </div>
                  <input
                    type="text"
                    required
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-xs text-gray-750 focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Business Hours</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                    <Clock size={14} />
                  </div>
                  <input
                    type="text"
                    placeholder="e.g. 10:00 AM - 10:00 PM"
                    value={businessHours}
                    onChange={(e) => setBusinessHours(e.target.value)}
                    className="w-full rounded-lg border border-gray-200 bg-white py-2.5 pl-9 pr-3 text-xs text-gray-750 focus:border-amber-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Location setup */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-2">Store Address</h3>
            
            <div>
              <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">Full Physical Street Address *</label>
              <textarea
                rows={2}
                required
                value={storeAddress}
                onChange={(e) => setStoreAddress(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">City / Town *</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">District *</label>
                <input
                  type="text"
                  required
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-750 focus:border-amber-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">State Province *</label>
                <input
                  type="text"
                  required
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-2xs font-semibold text-gray-450 uppercase block mb-1">PIN Code *</label>
                <input
                  type="text"
                  required
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value)}
                  className="w-full rounded-lg border border-gray-200 bg-white p-2.5 text-xs text-gray-700 focus:border-amber-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right side widgets: Location detail previews */}
        <div className="space-y-6">
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-gray-850 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
              Physical Location Preview
            </h3>
            
            <div className="space-y-4 text-xs leading-relaxed text-gray-600">
              <div className="flex gap-2.5">
                <MapPin size={16} className="text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="font-bold text-gray-900">{storeName}</h4>
                  <p className="mt-1">{storeAddress}</p>
                  <p>{city}, {district}</p>
                  <p>{state} - {pinCode}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 border-t border-gray-100 pt-3">
                <Phone size={15} className="text-gray-450 flex-shrink-0" />
                <span>{storeMobile}</span>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saveLoading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white py-3 text-xs font-semibold shadow-md shadow-amber-600/10"
          >
            {saveLoading ? (
              <div className="h-4 w-4 border-2 border-white border-t-transparent animate-spin rounded-full" />
            ) : (
              <>
                <Save size={15} /> Save Changes
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

import { MessageSquare } from 'lucide-react';
export default StoreSettings;
