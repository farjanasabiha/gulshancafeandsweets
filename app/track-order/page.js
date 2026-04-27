"use client";
import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '../Components/Common/Navbar';
import Footer from '../Components/Common/Footer';
import Image from 'next/image';
import {
  Search,
  Package,
  CheckCircle,
  Clock,
  Truck,
  ChefHat,
  XCircle,
  MapPin,
  Phone,
  User,
  ShoppingBag,
  Loader2,
  ArrowRight
} from 'lucide-react';

const ORDER_STATUS_CONFIG = {
  PENDING: {
    label: 'Order Placed',
    icon: Package,
    color: 'text-amber-600',
    bgColor: 'bg-amber-100',
    description: 'Your order has been received'
  },
  CONFIRMED: {
    label: 'Confirmed',
    icon: CheckCircle,
    color: 'text-blue-600',
    bgColor: 'bg-blue-100',
    description: 'Order confirmed by restaurant'
  },
  PREPARING: {
    label: 'Preparing',
    icon: ChefHat,
    color: 'text-orange-600',
    bgColor: 'bg-orange-100',
    description: 'Your food is being prepared'
  },
  READY: {
    label: 'Ready',
    icon: Clock,
    color: 'text-purple-600',
    bgColor: 'bg-purple-100',
    description: 'Order is ready for pickup/delivery'
  },
  COMPLETED: {
    label: 'Delivered',
    icon: Truck,
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-100',
    description: 'Order completed successfully'
  },
  CANCELLED: {
    label: 'Cancelled',
    icon: XCircle,
    color: 'text-red-600',
    bgColor: 'bg-red-100',
    description: 'Order has been cancelled'
  }
};

const STATUS_ORDER = ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'COMPLETED'];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState('');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleTrackOrder = useCallback(async (trackingNumberParam) => {
    const trackingNumber = (trackingNumberParam ?? orderNumber).toUpperCase();
    if (!trackingNumber.trim()) {
      setError('Please enter an order number');
      return;
    }

    setLoading(true);
    setError('');
    setSearched(true);

    const trimmedNumber = trackingNumber.trim();

    try {
      // Check if it's a catering order (starts with CAT-)
      if (trimmedNumber.toUpperCase().startsWith('CAT-')) {
        // Search in catering orders
        const cateringResponse = await fetch(
          `/api/catering-orders?orderNumber=${encodeURIComponent(trimmedNumber)}`
        );
        const cateringData = await cateringResponse.json();

        if (cateringData.ok || cateringData.success) {
          // Transform catering order to match display format
          const cateringOrder = cateringData.order;
          setOrder({
            id: cateringOrder.id,
            orderNumber: cateringOrder.orderNumber,
            status: cateringOrder.status,
            orderType: 'CATERING',
            serviceType: cateringOrder.serviceType,
            customerName: cateringOrder.customer?.name,
            customerPhone: cateringOrder.customer?.phone,
            items: cateringOrder.items?.map(item => ({
              name: item.name,
              quantity: item.quantity,
              price: item.pricePerServing || item.total / item.quantity,
              image: null,
            })) || [],
            subtotal: cateringOrder.pricing?.subtotal || 0,
            tax: cateringOrder.pricing?.tax || 0,
            deliveryFee: 0,
            discountAmount: 0,
            total: cateringOrder.pricing?.total || 0,
            deliveryAddress: cateringOrder.deliveryAddress,
            eventDetails: cateringOrder.eventDetails,
            advancePayment: cateringOrder.pricing?.advancePayment || 0,
            balanceDue: cateringOrder.pricing?.balanceDue || 0,
            createdAt: cateringOrder.createdAt,
            trackingHistory: [],
          });
          setError('');
        } else {
          setError(cateringData.error || 'Catering order not found');
          setOrder(null);
        }
      } else {
        // Search in regular orders
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL || 'https://admin.gulshansweetsny.com'}/api/orders/track?orderNumber=${encodeURIComponent(trimmedNumber)}`
        );
        const data = await response.json();

        if (data.ok) {
          setOrder(data.order);
          setError('');
        } else {
          setError(data.error || 'Order not found');
          setOrder(null);
        }
      }
    } catch (err) {
      console.error('Track order error:', err);
      setError('Failed to track order. Please try again.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }, [orderNumber]);

  useEffect(() => {
    const urlOrderNumber = searchParams.get('orderNumber');
    if (urlOrderNumber) {
      setOrderNumber(urlOrderNumber.toUpperCase());
      handleTrackOrder(urlOrderNumber);
    }
  }, [searchParams, handleTrackOrder]);

  const handleSubmit = (e) => {
    e.preventDefault();
    handleTrackOrder();
  };

  const getCurrentStatusIndex = () => {
    if (!order) return -1;
    return STATUS_ORDER.indexOf(order.status);
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const renderStatusIcon = (status, className) => {
    const StatusIcon = ORDER_STATUS_CONFIG[status]?.icon;
    return StatusIcon ? <StatusIcon className={className} /> : null;
  };

  return (
    <div className="max-w-3xl mx-auto px-4">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-100 rounded-full mb-4">
          <Package className="w-8 h-8 text-emerald-600" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Track Your Order</h1>
        <p className="text-gray-500">Enter your order number to see the current status</p>
      </div>

      {/* Search Form */}
      <form onSubmit={handleSubmit} className="mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-2 flex gap-2">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="Enter order number (e.g., ONL-1234567890-ABCD)"
              className="w-full pl-12 pr-4 py-3 rounded-lg border-0 focus:ring-2 focus:ring-emerald-500 text-gray-900 placeholder-gray-400 font-mono"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="bg-emerald-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center gap-2"
          >
            {loading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <>
                Track
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Error Message */}
      {error && searched && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-8 flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-700">{error}</p>
        </div>
      )}

      {/* Order Details */}
      {order && (
        <div className="space-y-6">
          {/* Status Card */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className={`p-6 ${ORDER_STATUS_CONFIG[order.status]?.bgColor}`}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center">
                    {renderStatusIcon(order.status, `w-7 h-7 ${ORDER_STATUS_CONFIG[order.status]?.color}`)}
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Current Status</p>
                    <h2 className={`text-2xl font-bold ${ORDER_STATUS_CONFIG[order.status]?.color}`}>
                      {ORDER_STATUS_CONFIG[order.status]?.label}
                    </h2>
                    <p className="text-gray-600 text-sm mt-1">
                      {ORDER_STATUS_CONFIG[order.status]?.description}
                    </p>
                  </div>
                </div>
                <div className="text-right hidden sm:block">
                  <p className="text-xs text-gray-500">Order Number</p>
                  <p className="font-mono font-bold text-gray-900">{order.orderNumber}</p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            {order.status !== 'CANCELLED' && (
              <div className="p-6 border-t border-gray-100">
                <div className="flex justify-between mb-2">
                  {STATUS_ORDER.map((status, index) => {
                    const isCompleted = index <= getCurrentStatusIndex();
                    const isCurrent = index === getCurrentStatusIndex();
                    return (
                      <div key={status} className="flex flex-col items-center flex-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-gray-100 text-gray-400'
                          } ${isCurrent ? 'ring-4 ring-emerald-100' : ''}`}>
                          {isCompleted ? (
                            <CheckCircle className="w-5 h-5" />
                          ) : (
                            renderStatusIcon(status, 'w-4 h-4')
                          )}
                        </div>
                        <p className={`text-xs text-center ${isCompleted ? 'text-gray-900 font-medium' : 'text-gray-400'
                          }`}>
                          {ORDER_STATUS_CONFIG[status]?.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="relative h-2 bg-gray-100 rounded-full mt-4">
                  <div
                    className="absolute h-full bg-emerald-600 rounded-full transition-all duration-500"
                    style={{ width: `${(getCurrentStatusIndex() / (STATUS_ORDER.length - 1)) * 100}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Catering Event Details */}
          {order.orderType === 'CATERING' && order.eventDetails && (
            <div className="bg-amber-50 rounded-xl border border-amber-200 p-5 mb-4">
              <h3 className="text-sm font-medium text-amber-800 mb-4 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Event Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-amber-600">Event Date</p>
                  <p className="font-semibold text-gray-900">
                    {new Date(order.eventDetails.eventDate).toLocaleDateString('en-US', {
                      month: 'short', day: 'numeric', year: 'numeric'
                    })}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-amber-600">Event Time</p>
                  <p className="font-semibold text-gray-900">{order.eventDetails.eventTime}</p>
                </div>
                <div>
                  <p className="text-xs text-amber-600">Guests</p>
                  <p className="font-semibold text-gray-900">{order.eventDetails.guestCount} people</p>
                </div>
                <div>
                  <p className="text-xs text-amber-600">Service</p>
                  <p className="font-semibold text-gray-900 capitalize">{order.serviceType?.toLowerCase()}</p>
                </div>
              </div>
              {order.advancePayment > 0 && (
                <div className="mt-4 pt-4 border-t border-amber-200 grid grid-cols-2 gap-4">
                  <div className="bg-emerald-100 rounded-lg p-3">
                    <p className="text-xs text-emerald-700">Advance Paid</p>
                    <p className="font-bold text-emerald-700">${order.advancePayment?.toFixed(2)}</p>
                  </div>
                  <div className="bg-amber-100 rounded-lg p-3">
                    <p className="text-xs text-amber-700">Balance Due</p>
                    <p className="font-bold text-amber-700">${order.balanceDue?.toFixed(2)}</p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Order Info Grid */}
          <div className="grid sm:grid-cols-2 gap-4">
            {/* Customer Info */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                Customer Details
              </h3>
              <p className="font-semibold text-gray-900">{order.customerName}</p>
              {order.customerPhone && (
                <p className="text-gray-600 flex items-center gap-2 mt-1">
                  <Phone className="w-4 h-4" />
                  {order.customerPhone}
                </p>
              )}
            </div>

            {/* Delivery Address */}
            {order.deliveryAddress && (
              <div className="bg-white rounded-xl border border-gray-200 p-5">
                <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Delivery Address
                </h3>
                <p className="text-gray-900">
                  {order.deliveryAddress.street}
                  {order.deliveryAddress.city && `, ${order.deliveryAddress.city}`}
                  {order.deliveryAddress.state && `, ${order.deliveryAddress.state}`}
                  {order.deliveryAddress.zipCode && ` ${order.deliveryAddress.zipCode}`}
                </p>
              </div>
            )}
          </div>

          {/* Order Items */}
          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="p-5 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-gray-500" />
                Order Items ({order.items?.length || 0})
              </h3>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items?.map((item, index) => (
                <div key={index} className="p-4 flex items-center gap-4">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={item.name}
                      width={56}
                      height={56}
                      className="w-14 h-14 rounded-lg object-cover bg-gray-100"
                      unoptimized
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-gray-100 flex items-center justify-center">
                      <ChefHat className="w-6 h-6 text-gray-400" />
                    </div>
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-gray-900">{item.name}</p>
                    {item.specialInstructions && (
                      <p className="text-sm text-gray-500">{item.specialInstructions}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">${(item.price * item.quantity).toFixed(2)}</p>
                    <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Total */}
            <div className="p-5 bg-gray-50 border-t border-gray-100">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>${order.subtotal?.toFixed(2)}</span>
                </div>
                {order.deliveryFee > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Delivery Fee</span>
                    <span>${order.deliveryFee?.toFixed(2)}</span>
                  </div>
                )}
                {order.tax > 0 && (
                  <div className="flex justify-between text-gray-600">
                    <span>Tax</span>
                    <span>${order.tax?.toFixed(2)}</span>
                  </div>
                )}
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span>-${order.discountAmount?.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between font-bold text-gray-900 text-lg pt-2 border-t border-gray-200">
                  <span>Total</span>
                  <span>${order.total?.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Tracking History */}
          {order.trackingHistory && order.trackingHistory.length > 0 && (
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <div className="p-5 border-b border-gray-100">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-500" />
                  Order Timeline
                </h3>
              </div>
              <div className="p-5">
                <div className="space-y-4">
                  {order.trackingHistory.map((track, index) => {
                    const config = ORDER_STATUS_CONFIG[track.status];
                    return (
                      <div key={index} className="flex gap-4">
                        <div className="relative">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${config?.bgColor || 'bg-gray-100'}`}>
                            {renderStatusIcon(track.status, `w-5 h-5 ${config?.color}`)}
                          </div>
                          {index < order.trackingHistory.length - 1 && (
                            <div className="absolute top-10 left-1/2 -translate-x-1/2 w-0.5 h-8 bg-gray-200" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <p className={`font-medium ${config?.color || 'text-gray-900'}`}>
                            {config?.label || track.status}
                          </p>
                          {track.message && (
                            <p className="text-gray-600 text-sm">{track.message}</p>
                          )}
                          <p className="text-gray-400 text-xs mt-1">
                            {formatDate(track.timestamp)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Order Date */}
          <div className="text-center text-sm text-gray-500">
            Order placed on {formatDate(order.createdAt)}
          </div>
        </div>
      )}

      {/* Empty State */}
      {!order && !loading && !error && searched && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No order found with that number</p>
        </div>
      )}
    </div>
  );
}

function LoadingFallback() {
  return (
    <div className="max-w-3xl mx-auto px-4">
      <div className="text-center mb-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4 animate-pulse" />
        <div className="h-8 bg-gray-200 rounded w-48 mx-auto mb-2 animate-pulse" />
        <div className="h-4 bg-gray-100 rounded w-64 mx-auto animate-pulse" />
      </div>
      <div className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
        <div className="h-12 bg-gray-100 rounded" />
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-gray-50 pt-24 pb-12">
        <Suspense fallback={<LoadingFallback />}>
          <TrackOrderContent />
        </Suspense>
      </div>
      <Footer />
    </>
  );
}
