'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { CheckCircle, Home, ShoppingBag, Loader2, MapPin } from 'lucide-react';
import { useRestaurantStore } from '../store/restaurantStore';
import { OrderService } from '../services/orderService';

const ConfirmationPage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const orderId = searchParams.get('orderId');
    const orderNumber = searchParams.get('orderNumber');
    const orderTypeParam = searchParams.get('orderType');

    const [orderData, setOrderData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const resetOrder = useRestaurantStore((state) => state.resetOrder);

    useEffect(() => {
        const fetchOrderData = async () => {
            if (!orderId) {
                setError('No order ID provided');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const data = await OrderService.getOrder(orderId);
                setOrderData(data.order);
                setError(null);
            } catch (err) {
                console.error('Error fetching order:', err);
                setError(err.message || 'Failed to load order details');
            } finally {
                setLoading(false);
            }
        };

        fetchOrderData();
    }, [orderId]);

    const handleNewOrder = () => {
        resetOrder();
        router.push('/menu');
    };

    const handleBackToHome = () => {
        router.push('/');
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-10 h-10 animate-spin text-emerald-600 mx-auto mb-3" />
                    <p className="text-gray-500">Loading order details...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
                <div className="max-w-sm w-full bg-white rounded-xl p-8 text-center border border-gray-200">
                    <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                        <span className="text-xl">❌</span>
                    </div>
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Order</h2>
                    <p className="text-gray-500 text-sm mb-6">{error}</p>
                    <button
                        onClick={handleBackToHome}
                        className="w-full bg-emerald-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-emerald-700 transition-colors"
                    >
                        Back to Home
                    </button>
                </div>
            </div>
        );
    }

    // No order data
    if (!orderData) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <p className="text-gray-500">No order data available</p>
            </div>
        );
    }

    const isDineIn = (orderTypeParam === 'dine-in') || (orderData?.orderType === 'DINE_IN');
    const isPaymentSucceeded = orderData?.payment?.status === 'SUCCEEDED';

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-12">
            <div className="max-w-md w-full">
                {/* Success Icon */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-emerald-100 rounded-full mb-6">
                        <CheckCircle className="w-10 h-10 text-emerald-600" strokeWidth={2} />
                    </div>

                    <h1 className="text-3xl font-bold text-gray-900 mb-2">
                        Order Confirmed!
                    </h1>
                    <p className="text-gray-500">
                        Thank you for your order
                    </p>
                </div>

                {/* Order Card */}
                <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                    {/* Order Number */}
                    <div className="text-center mb-6">
                        <p className="text-xs text-gray-400 uppercase tracking-wider mb-2">
                            Order Number
                        </p>
                        <p className="text-xl font-bold text-gray-900 font-mono">
                            {orderNumber || `#${orderId?.substring(0, 12)}`}
                        </p>
                    </div>

                    <div className="border-t border-gray-100 pt-4">
                        {/* Order Summary */}
                        <div className="space-y-2 text-sm">
                            <div className="flex justify-between text-gray-500">
                                <span>Items</span>
                                <span>{orderData.items?.length || 0} items</span>
                            </div>
                            <div className="flex justify-between text-gray-500">
                                <span>Subtotal</span>
                                <span>${orderData.subtotal?.toFixed(2)}</span>
                            </div>
                            {orderData.deliveryFee > 0 && (
                                <div className="flex justify-between text-gray-500">
                                    <span>Delivery</span>
                                    <span>${orderData.deliveryFee?.toFixed(2)}</span>
                                </div>
                            )}
                            {orderData.tax > 0 && (
                                <div className="flex justify-between text-gray-500">
                                    <span>Tax</span>
                                    <span>${orderData.tax?.toFixed(2)}</span>
                                </div>
                            )}
                            {orderData.discountAmount > 0 && (
                                <div className="flex justify-between text-emerald-600">
                                    <span>Discount</span>
                                    <span>-${orderData.discountAmount?.toFixed(2)}</span>
                                </div>
                            )}
                            <div className="flex justify-between font-semibold text-gray-900 pt-2 border-t border-gray-100">
                                <span>{isPaymentSucceeded ? 'Total Paid' : isDineIn ? 'Total Due' : 'Total'}</span>
                                <span>${orderData.total?.toFixed(2)}</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Payment Status */}
                {!isPaymentSucceeded && (
                    <div className={`rounded-lg px-4 py-3 mb-6 flex items-center gap-3 ${isDineIn ? 'bg-yellow-50' : 'bg-gray-50'}`}>
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${isDineIn ? 'bg-yellow-100' : 'bg-gray-100'}`}>
                            <span className={`${isDineIn ? 'text-yellow-600' : 'text-gray-600'}`}>💳</span>
                        </div>
                        <div>
                            <p className={`text-sm font-medium ${isDineIn ? 'text-yellow-800' : 'text-gray-800'}`}>{isDineIn ? 'Payment at Restaurant' : 'Payment Pending'}</p>
                            <p className={`text-xs ${isDineIn ? 'text-yellow-700' : 'text-gray-600'}`}>{isDineIn ? 'Please pay at the restaurant counter.' : 'Your payment has not been processed.'}</p>
                        </div>
                    </div>
                )}
                {isPaymentSucceeded && (
                    <div className="bg-emerald-50 rounded-lg px-4 py-3 mb-6 flex items-center gap-3">
                        <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center flex-shrink-0">
                            <CheckCircle className="w-4 h-4 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-sm font-medium text-emerald-800">Payment Successful</p>
                            <p className="text-xs text-emerald-600">Your payment has been processed</p>
                        </div>
                    </div>
                )}

                {/* Track Order Button */}
                <button
                    onClick={() => router.push(`/track-order?orderNumber=${orderNumber || orderData?.orderNumber}`)}
                    className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white px-4 py-3 rounded-lg font-medium hover:bg-emerald-700 transition-colors mb-3"
                >
                    <MapPin size={18} />
                    Track Your Order
                </button>

                {/* Action Buttons */}
                <div className="grid grid-cols-2 gap-3 mb-6">
                    <button
                        onClick={handleBackToHome}
                        className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                        <Home size={18} />
                        Home
                    </button>
                    <button
                        onClick={handleNewOrder}
                        className="flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 px-4 py-3 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                    >
                        <ShoppingBag size={18} />
                        Order Again
                    </button>
                </div>

                {/* Email Confirmation */}
                {orderData.customer?.email && (
                    <p className="text-center text-sm text-gray-400">
                        Confirmation sent to{' '}
                        <span className="text-gray-600">{orderData.customer.email}</span>
                    </p>
                )}
            </div>
        </div>
    );
};

export default ConfirmationPage;
