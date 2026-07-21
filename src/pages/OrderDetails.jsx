import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { 
  ArrowLeft, 
  User, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  MessageSquare,
  CheckCircle,
  Truck,
  RotateCcw,
  IndianRupee,
  Calendar,
  AlertCircle
} from 'lucide-react';

const OrderDetails = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();

  // State Management
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(null);

  // Fetch Order details
  const fetchOrder = async () => {
    try {
      const response = await api.get(`/orders/${orderId}`);
      setOrder(response.data);
    } catch (err) {
      console.error('Error fetching order details:', err);
      setError('Failed to load order details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [orderId]);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleStatusUpdate = async (newStatus, reasonMsg = '') => {
    setActionLoading(true);
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setToast({ type: 'success', message: `Order status changed to ${newStatus.replace(/_/g, ' ')}.` });
      fetchOrder();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to update status.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleAccept = async () => {
    if (!window.confirm(`Are you sure you want to accept order ${order.orderNumber}?`)) return;
    setActionLoading(true);
    try {
      await api.post(`/orders/${orderId}/accept`);
      setToast({ type: 'success', message: 'Order accepted successfully.' });
      fetchOrder();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to accept order.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    const reason = window.prompt('Please enter the rejection reason:', 'Product unavailable');
    if (reason === null) return;
    if (!reason.trim()) {
      alert('Rejection reason is required.');
      return;
    }
    setActionLoading(true);
    try {
      await api.post(`/orders/${orderId}/reject`, { reason });
      setToast({ type: 'success', message: 'Order rejected. Stock restored.' });
      fetchOrder();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to reject order.' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    const reason = window.prompt('Please enter the cancellation reason:', 'Customer requested cancellation');
    if (reason === null) return;
    if (!reason.trim()) {
      alert('Cancellation reason is required.');
      return;
    }
    setActionLoading(true);
    try {
      await api.post(`/orders/${orderId}/cancel`, { reason });
      setToast({ type: 'success', message: 'Order cancelled. Stock restored.' });
      fetchOrder();
    } catch (err) {
      setToast({ type: 'error', message: err.response?.data?.message || 'Failed to cancel order.' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-amber-600 border-t-transparent"></div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="rounded-xl border border-rose-100 bg-rose-50 p-5 text-center text-rose-800">
        <AlertCircle size={32} className="mx-auto text-rose-600 mb-2" />
        <h3 className="text-md font-bold">{error || 'Order not found.'}</h3>
        <Link to="/orders" className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-800 hover:underline">
          <ArrowLeft size={14} /> Back to orders
        </Link>
      </div>
    );
  }

  // Generate WhatsApp message URL helper
  const getWhatsAppLink = () => {
    const itemsList = order.items.map(item => `- ${item.productName} (Size: ${item.size}, Color: ${item.color}) x${item.quantity}`).join('%0A');
    const text = `Hello ${order.customerName},%0AThis is Boron Trends Men's Wear. Regarding your Order *${order.orderNumber}* for:%0A${itemsList}%0ATotal Amount: *₹${parseFloat(order.finalTotal).toLocaleString('en-IN')}*.%0AWe are checking on your delivery details. Thank you!`;
    const cleanedMobile = order.customerMobile.replace(/[^\d+]/g, '');
    return `https://wa.me/${cleanedMobile}?text=${text}`;
  };

  // Status Badge Class
  const getStatusBadgeClass = (s) => {
    switch (s) {
      case 'PENDING_WHATSAPP_CONFIRMATION': return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'CONFIRMED': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'PROCESSING': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'PACKED': return 'bg-indigo-50 text-indigo-700 border-indigo-100';
      case 'SHIPPED': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'DELIVERED': return 'bg-green-150 text-green-800 border-green-200';
      case 'REJECTED':
      case 'CANCELLED': return 'bg-rose-50 text-rose-700 border-rose-100';
      default: return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Toast Alert */}
      {toast && (
        <div className={`fixed bottom-4 right-4 z-50 rounded-lg px-4 py-3 text-sm text-white shadow-lg transition-all duration-300 ${toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'}`}>
          {toast.message}
        </div>
      )}

      {/* Back & Breadcrumb Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-gray-100 pb-4">
        <div className="flex items-center gap-3">
          <Link to="/orders" className="flex h-8 w-8 items-center justify-center rounded-lg border border-gray-200 text-gray-650 hover:bg-gray-50">
            <ArrowLeft size={16} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-gray-800">Order {order.orderNumber}</h2>
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-2xs font-semibold ${getStatusBadgeClass(order.status)}`}>
                {order.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-3xs font-semibold text-gray-400 uppercase tracking-wider mt-0.5">
              Placed on {new Date(order.createdAt).toLocaleString('en-IN')}
            </p>
          </div>
        </div>

        {/* WhatsApp & Dial triggers */}
        <div className="flex flex-wrap gap-2">
          <a
            href={`tel:${order.customerMobile}`}
            className="flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <Phone size={14} /> Call Customer
          </a>
          <a
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500"
          >
            <MessageSquare size={14} /> Message WhatsApp
          </a>
        </div>
      </div>

      {/* Status Transition Action Panel */}
      <div className="rounded-xl border border-amber-100 bg-amber-50/15 p-5 shadow-sm">
        <h3 className="text-2xs font-bold uppercase tracking-wider text-amber-800 mb-3.5">Fulfillment Workflows</h3>
        <div className="flex flex-wrap gap-2">
          {/* Acceptance Actions */}
          {order.status === 'PENDING_WHATSAPP_CONFIRMATION' && (
            <>
              <button
                disabled={actionLoading}
                onClick={handleAccept}
                className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <CheckCircle size={14} /> ACCEPT ORDER (CONFIRM)
              </button>
              <button
                disabled={actionLoading}
                onClick={handleReject}
                className="flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                <RotateCcw size={14} /> REJECT ORDER
              </button>
            </>
          )}

          {/* Sequential Status Transitions */}
          {order.status === 'CONFIRMED' && (
            <button
              disabled={actionLoading}
              onClick={() => handleStatusUpdate('PROCESSING')}
              className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-500"
            >
              <Clock size={14} /> START PROCESSING
            </button>
          )}
          {order.status === 'PROCESSING' && (
            <button
              disabled={actionLoading}
              onClick={() => handleStatusUpdate('PACKED')}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-505"
            >
              <CheckCircle size={14} /> MARK AS PACKED
            </button>
          )}
          {order.status === 'PACKED' && (
            <button
              disabled={actionLoading}
              onClick={() => handleStatusUpdate('SHIPPED')}
              className="flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-500"
            >
              <Truck size={14} /> MARK AS SHIPPED
            </button>
          )}
          {order.status === 'SHIPPED' && (
            <button
              disabled={actionLoading}
              onClick={() => handleStatusUpdate('OUT_FOR_DELIVERY')}
              className="flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-500"
            >
              <Truck size={14} /> OUT FOR DELIVERY
            </button>
          )}
          {order.status === 'OUT_FOR_DELIVERY' && (
            <button
              disabled={actionLoading}
              onClick={() => handleStatusUpdate('DELIVERED')}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
            >
              <CheckCircle size={14} /> MARK AS DELIVERED
            </button>
          )}

          {/* Cancellation Option (Non-terminal states) */}
          {!['DELIVERED', 'CANCELLED', 'REJECTED'].includes(order.status) && (
            <button
              disabled={actionLoading}
              onClick={handleCancel}
              className="flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 ml-auto"
            >
              Cancel Order
            </button>
          )}
        </div>
      </div>

      {/* Main Grid split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left 2 cols: Items & Invoice summary */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items Table */}
          <div className="rounded-xl border border-gray-150 bg-white shadow-sm overflow-hidden">
            <div className="border-b border-gray-100 px-5 py-4">
              <h3 className="text-sm font-bold text-gray-800">Order Items</h3>
            </div>
            <div className="divide-y divide-gray-100 text-xs">
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-4 p-5 items-center hover:bg-gray-50/40">
                  <div className="h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100 border border-gray-200">
                    <img
                      src={item.imageUrl || 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=80'}
                      alt={item.productName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 truncate">{item.productName}</h4>
                    <p className="text-3xs font-semibold text-gray-450 uppercase mt-0.5 tracking-wider">
                      SKU: {item.variantSku} | Color: {item.color} | Size: {item.size}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">₹{parseFloat(item.unitPrice).toLocaleString('en-IN')}</p>
                    <p className="text-2xs text-gray-450 mt-0.5">Qty {item.quantity}</p>
                  </div>
                  <div className="text-right w-24">
                    <p className="font-bold text-gray-900">₹{parseFloat(item.lineTotal).toLocaleString('en-IN')}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Summary */}
            <div className="border-t border-gray-100 bg-gray-50/50 p-5 text-xs">
              <div className="space-y-2 max-w-sm ml-auto">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{parseFloat(order.subtotal).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Discount</span>
                  <span className="text-emerald-600">-₹{parseFloat(order.discount).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span>₹{parseFloat(order.deliveryCharge).toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-bold text-gray-900">
                  <span>Final Total</span>
                  <span>₹{parseFloat(order.finalTotal).toLocaleString('en-IN')}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cancellation / Rejection Audit Alerts */}
          {(order.status === 'CANCELLED' || order.status === 'REJECTED') && (
            <div className="rounded-xl border border-rose-250 bg-rose-50/40 p-5">
              <h3 className="text-xs font-bold text-rose-800 uppercase tracking-wider mb-2">
                Order Cancellation Details
              </h3>
              <p className="text-xs text-rose-900">
                <strong>Reason:</strong> {order.cancellationReason || order.rejectionReason || 'No reason provided.'}
              </p>
              <p className="text-3xs text-rose-700 mt-1 uppercase font-semibold">
                Updated on {new Date(order.updatedAt).toLocaleString('en-IN')} {order.cancelledBy ? `by ${order.cancelledBy}` : ''}
              </p>
            </div>
          )}

          {/* Customer Note */}
          {order.customerNote && (
            <div className="rounded-xl border border-gray-200 bg-white p-5">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-2">Customer Remarks</h3>
              <p className="text-xs text-gray-600 italic bg-gray-50 p-3 rounded-lg border border-gray-100">
                "{order.customerNote}"
              </p>
            </div>
          )}
        </div>

        {/* Right 1 col: Customer profile details & timeline */}
        <div className="space-y-6">
          {/* Customer profile card */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
              Customer Profile
            </h3>
            
            <div className="space-y-4 text-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-650">
                  <User size={16} />
                </div>
                <div>
                  <p className="font-bold text-gray-900">{order.customerName}</p>
                  <p className="text-3xs text-gray-400 font-medium">Customer</p>
                </div>
              </div>

              <div className="space-y-2 border-t border-gray-100 pt-3 text-gray-600">
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-gray-450" />
                  <span>{order.customerMobile}</span>
                </div>
                {order.customerEmail && (
                  <div className="flex items-center gap-2">
                    <Mail size={14} className="text-gray-450" />
                    <span className="truncate">{order.customerEmail}</span>
                  </div>
                )}
              </div>

              <div className="border-t border-gray-100 pt-3">
                <h4 className="font-semibold text-gray-800 mb-1.5 flex items-center gap-1">
                  <MapPin size={13} className="text-amber-600" /> Delivery Address
                </h4>
                <div className="text-gray-600 pl-4 space-y-0.5 leading-relaxed">
                  <p className="font-semibold text-gray-800">{order.customerName}</p>
                  <p>{order.customerStreetAddress}</p>
                  {order.customerArea && <p>Area: {order.customerArea}</p>}
                  {order.customerLandmark && <p>Landmark: {order.customerLandmark}</p>}
                  <p>{order.customerCity}, {order.customerDistrict}</p>
                  <p>{order.customerState} - {order.customerPinCode}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Timeline History */}
          <div className="rounded-xl border border-gray-150 bg-white p-5 shadow-sm">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2 flex items-center gap-1.5">
              <Clock size={14} className="text-gray-400" /> Order Status History
            </h3>

            <div className="relative pl-6 border-l border-gray-200 ml-3 space-y-5 py-2 text-xs">
              {order.statusHistory.map((history) => (
                <div key={history.id} className="relative">
                  {/* Point Indicator */}
                  <span className="absolute -left-8.5 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white border border-amber-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
                  </span>
                  <div>
                    <span className="font-bold text-gray-800 capitalize">
                      {history.newStatus.toLowerCase().replace(/_/g, ' ')}
                    </span>
                    <p className="text-2xs text-gray-500 mt-0.5">{history.reason}</p>
                    <span className="text-3xs text-gray-400 font-medium block mt-1">
                      {new Date(history.createdAt).toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetails;
