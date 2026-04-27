'use client';

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { ShoppingBag, Check, Phone, User, Plus, Minus, X, AlertCircle, Hash, CreditCard } from 'lucide-react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import StripeProvider from '../components/StripeProvider';
import { useRestaurantStore } from '../store/restaurantStore';
import { OrderService } from '../services/orderService';
import { isStripeConfigured } from '../config/stripe';

function DineInCheckoutPageContent() {
  const router = useRouter();

  // Get cart and actions from store
  const cart = useRestaurantStore((state) => state.cart);
  const updateQuantity = useRestaurantStore((state) => state.updateQuantity);
  const removeFromCart = useRestaurantStore((state) => state.removeFromCart);
  const getTotalPrice = useRestaurantStore((state) => state.getTotalPrice);

  // Get order details from store (pre-filled from dine-in page)
  const orderDetails = useRestaurantStore((state) => state.orderDetails);

  const [formData, setFormData] = useState({
    customerName: orderDetails?.name || '',
    phone: orderDetails?.phone || '',
    tableNumber: orderDetails?.tableNumber || '',
    // Card billing fields
    cardholderName: '',
    billingCountry: 'US',
    billingZip: ''
  });

  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [paymentError, setPaymentError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);

  const stripe = useStripe();
  const elements = useElements();

  // Calculate totals from cart
  const subtotal = getTotalPrice();
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  // Update form data when orderDetails change
  useEffect(() => {
    if (orderDetails) {
      setFormData(prev => ({
        ...prev,
        customerName: orderDetails.name || '',
        phone: orderDetails.phone || '',
        tableNumber: orderDetails.tableNumber || ''
      }));
    }
  }, [orderDetails]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });

    // Clear error for this field when user starts typing
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: '' });
    }
  };

  const validateForm = () => {
    const errors = {};

    // Required fields validation
    if (!formData.customerName.trim()) errors.customerName = 'Customer name is required';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    if (!formData.tableNumber.trim()) errors.tableNumber = 'Table number is required';

    // Card billing validation
    if (paymentMethod === 'card') {
      if (!formData.cardholderName.trim()) errors.cardholderName = 'Cardholder name is required';
      if (!formData.billingZip.trim()) errors.billingZip = 'Billing ZIP code is required';
      if (!formData.billingCountry.trim()) errors.billingCountry = 'Country is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Check if cart is empty
    if (cart.length === 0) {
      toast.error('Your cart is empty. Please add items before checking out.');
      return;
    }

    // Validate form
    if (!validateForm()) {
      toast.error('Please fill in all required fields correctly.');
      return;
    }

    if (paymentMethod === 'card') {
      // Check if Stripe is loaded
      if (!stripe || !elements) {
        toast('Payment system is loading. Please wait a moment.');
        return;
      }

      // Check if card is complete
      if (!cardComplete) {
        toast.error('Please enter your card information.');
        setPaymentError('Please complete your card details');
        return;
      }
    }

    setIsSubmitting(true);
    setPaymentError(null);

    try {
      if (paymentMethod === 'card') {
        // --- STRIPE PAYMENT FLOW ---

        // Step 1: Create Payment Intent
        const paymentIntentResponse = await fetch('/api/create-payment-intent', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: total,
            orderDetails: {
              name: formData.customerName,
              phone: formData.phone,
              email: 'dinein@example.com', // Placeholder for dine-in
            },
          }),
        });

        const paymentIntentData = await paymentIntentResponse.json();

        if (!paymentIntentResponse.ok) {
          throw new Error(paymentIntentData.error || 'Failed to create payment intent');
        }

        const { clientSecret } = paymentIntentData;

        // Step 2: Confirm the payment with Stripe
        const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
          payment_method: {
            card: elements.getElement(CardElement),
            billing_details: {
              name: formData.cardholderName || formData.customerName,
              phone: formData.phone,
              address: {
                postal_code: formData.billingZip,
                country: formData.billingCountry,
              },
            },
          },
        });

        if (error) {
          console.error('Payment failed:', error);
          setPaymentError(error.message || 'Payment could not be completed');
          setIsSubmitting(false);
          return;
        }

        if (paymentIntent && paymentIntent.status === 'succeeded') {
          console.log('Payment succeeded, creating order...');

          // Step 3: Create Order
          const orderData = OrderService.prepareOrderData({
            cart,
            customerInfo: {
              fullName: formData.customerName,
              phone: formData.phone,
              email: null,
              company: null,
            },
            deliveryAddress: null,
            serviceType: 'DINE_IN',
            couponCode: null,
            tip: 0,
            paymentMethod: 'STRIPE',
            specialNotes: null,
            tableNumber: formData.tableNumber,
            // Billing info
            cardholderName: formData.cardholderName,
            billingCountry: formData.billingCountry,
            billingZip: formData.billingZip,
          });

          const orderResponse = await OrderService.createOrder(orderData);

          if ((orderResponse.ok || orderResponse.success) && orderResponse.order) {
            // Step 4: Create Payment Record
            try {
              await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://admin.gulshansweetsny.com'}/api/payments`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  orderId: orderResponse.order.id,
                  amount: total,
                  currency: 'usd',
                  method: 'CARD',
                  stripePaymentId: paymentIntent.id,
                  paymentIntentId: paymentIntent.id,
                  cardholderName: formData.cardholderName,
                  billingCountry: formData.billingCountry,
                  billingZipCode: formData.billingZip,
                }),
              });
            } catch (err) {
              console.error('Failed to create payment record:', err);
              // Continue anyway as order is created
            }

            // Success
            const { clearCart } = useRestaurantStore.getState();
            clearCart();
            router.push(`/confirmation?orderId=${orderResponse.order.id}&orderNumber=${orderResponse.order.orderNumber}&orderType=dine-in`);
          } else {
            throw new Error('Failed to create order in system');
          }
        }
      } else {
        // --- CASH / PAY LATER FLOW ---
        const orderData = OrderService.prepareOrderData({
          cart,
          customerInfo: {
            fullName: formData.customerName,
            phone: formData.phone,
            email: null,
            company: null,
          },
          deliveryAddress: null,
          serviceType: 'DINE_IN',
          couponCode: null,
          tip: 0,
          paymentMethod: 'CASH',
          specialNotes: null,
          tableNumber: formData.tableNumber,
        });

        console.log('Creating dine-in order with data:', orderData);

        const orderResponse = await OrderService.createOrder(orderData);

        if ((orderResponse.ok || orderResponse.success) && orderResponse.order) {
          console.log('Dine-in order created successfully!');

          const { clearCart } = useRestaurantStore.getState();
          clearCart();
          router.push(`/confirmation?orderId=${orderResponse.order.id}&orderNumber=${orderResponse.order.orderNumber}&orderType=dine-in`);
        } else {
          console.error('Order response invalid:', orderResponse);
          throw new Error('Failed to create order in system');
        }
      }
    } catch (error) {
      console.error('Order creation failed:', error);
      toast.error(`Order creation failed: ${error.message}. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="lg:flex lg:gap-8">
          {/* Left Side - Form */}
          <div className="flex-1 lg:max-w-4xl">
            <div className="px-4 sm:px-6 lg:px-8 py-6 sm:py-8 lg:py-12">
              <div className="mb-6 sm:mb-8 lg:mb-10">
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Dine-In Order</h1>
                <p className="text-gray-600">Complete your table order details</p>
              </div>

              {/* Customer Information */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <User className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Customer Information</h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Customer Name *
                    </label>
                    <input
                      type="text"
                      name="customerName"
                      value={formData.customerName}
                      onChange={handleChange}
                      className={`w-full px-3 sm:px-4 py-2 font-semibold text-black sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.customerName ? 'border-red-500' : 'border-gray-300'
                        }`}
                      placeholder="John Doe"
                    />
                    {formErrors.customerName && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle size={12} />
                        {formErrors.customerName}
                      </p>
                    )}
                  </div>

                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 font-semibold text-black sm:py-3 pl-9 sm:pl-11 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.phone ? 'border-red-500' : 'border-gray-300'
                          }`}
                        placeholder="+1 (555) 000-0000"
                      />
                      {formErrors.phone && (
                        <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {formErrors.phone}
                        </p>
                      )}
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Table Information */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <Hash className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Table Information</h2>
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-3">
                    Select Your Table *
                  </label>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2 sm:gap-3">
                    {Array.from({ length: 12 }, (_, i) => 201 + i).map((table) => (
                      <button
                        key={table}
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, tableNumber: table.toString() });
                          if (formErrors.tableNumber) {
                            setFormErrors({ ...formErrors, tableNumber: '' });
                          }
                        }}
                        className={`p-3 sm:p-4 rounded-xl text-lg font-bold border-2 cursor-pointer transition-all duration-200 ${formData.tableNumber === table.toString()
                          ? 'border-orange-500 bg-gradient-to-br from-orange-50 to-red-50 text-orange-600 shadow-md scale-105'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-orange-300 hover:bg-orange-50'
                          }`}
                      >
                        {table}
                      </button>
                    ))}
                  </div>
                  <div className="mt-4">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Or enter your table number
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        name="tableNumber"
                        value={formData.tableNumber}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 font-semibold text-black sm:py-3 pl-9 sm:pl-11 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.tableNumber ? 'border-red-500' : 'border-gray-300'
                          }`}
                        placeholder="e.g., 201"
                      />
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        #
                      </span>
                    </div>
                  </div>
                  {formErrors.tableNumber && (
                    <p className="mt-3 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle size={12} />
                      {formErrors.tableNumber}
                    </p>
                  )}
                  {formData.tableNumber && (
                    <p className="mt-3 text-sm text-gray-600">
                      Selected: <span className="font-bold text-orange-600">Table {formData.tableNumber}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <CreditCard className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Payment Method</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Card Option */}
                  <div
                    className={`border-2 rounded-xl mb-4 transition-all cursor-pointer ${paymentMethod === 'card' ? 'border-blue-500 bg-blue-50' : 'border-gray-300 bg-white'
                      }`}
                    onClick={() => setPaymentMethod('card')}
                  >
                    <div className="p-4 sm:p-5 flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${paymentMethod === 'card' ? 'border-blue-600' : 'border-gray-300'
                        }`}>
                        {paymentMethod === 'card' && <div className="w-3 h-3 rounded-full bg-blue-600"></div>}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Credit/Debit Card</h3>
                        <p className="text-xs text-gray-500">Pay securely with your card</p>
                      </div>
                    </div>
                  </div>

                  {/* Card Input - Shows CardElement */}
                  {paymentMethod === 'card' && (
                    <div className="border-2 border-gray-300 rounded-xl p-4 sm:p-6 bg-white animate-in fade-in slide-in-from-top-4 duration-300">
                      <div className="space-y-4">
                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-3">
                            Card Information *
                          </label>
                          {!isStripeConfigured() ? (
                            <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm">
                              Payment system configuration error. Please contact support.
                            </div>
                          ) : (
                            <div className="p-4 border-2 border-gray-300 rounded-lg bg-white focus-within:border-orange-500 focus-within:ring-2 focus-within:ring-orange-200 transition min-h-[50px] relative">
                              {!stripe && (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-50 bg-opacity-50 rounded-lg z-10">
                                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-orange-500"></div>
                                </div>
                              )}
                              <CardElement
                                options={{
                                  style: {
                                    base: {
                                      fontSize: '16px',
                                      color: '#000000',
                                      fontWeight: '600',
                                      fontFamily: 'system-ui, -apple-system, sans-serif',
                                      '::placeholder': {
                                        color: '#9CA3AF',
                                      },
                                      iconColor: '#6B7280',
                                    },
                                    invalid: {
                                      color: '#EF4444',
                                      iconColor: '#EF4444',
                                    },
                                  },
                                  hidePostalCode: true,
                                }}
                                onChange={(e) => {
                                  setCardComplete(e.complete);
                                  setPaymentError(e.error ? e.error.message : null);
                                }}
                              />
                            </div>
                          )}
                        </div>

                        {paymentError && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <div className="flex items-center gap-2">
                              <AlertCircle size={16} className="text-red-600" />
                              <p className="text-sm text-red-600">{paymentError}</p>
                            </div>
                          </div>
                        )}

                        {/* Cardholder Name */}
                        <div>
                          <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                            Cardholder Name *
                          </label>
                          <input
                            type="text"
                            name="cardholderName"
                            value={formData.cardholderName}
                            onChange={handleChange}
                            className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.cardholderName ? 'border-red-500' : 'border-gray-300'
                              }`}
                            placeholder="Full name on card"
                          />
                          {formErrors.cardholderName && (
                            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                              <AlertCircle size={12} />
                              {formErrors.cardholderName}
                            </p>
                          )}
                        </div>

                        {/* Country and ZIP */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {/* Country */}
                          <div>
                            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                              Country or Region *
                            </label>
                            <select
                              name="billingCountry"
                              value={formData.billingCountry}
                              onChange={handleChange}
                              className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.billingCountry ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                              <option value="US">United States</option>
                              <option value="CA">Canada</option>
                              <option value="GB">United Kingdom</option>
                              <option value="AU">Australia</option>
                              <option value="DE">Germany</option>
                              <option value="FR">France</option>
                              <option value="IT">Italy</option>
                              <option value="ES">Spain</option>
                              <option value="NL">Netherlands</option>
                              <option value="SE">Sweden</option>
                              <option value="NO">Norway</option>
                              <option value="DK">Denmark</option>
                              <option value="FI">Finland</option>
                              <option value="IE">Ireland</option>
                              <option value="PK">Pakistan</option>
                              <option value="IN">India</option>
                              <option value="BD">Bangladesh</option>
                            </select>
                            {formErrors.billingCountry && (
                              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {formErrors.billingCountry}
                              </p>
                            )}
                          </div>

                          {/* Billing ZIP */}
                          <div>
                            <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                              Billing ZIP Code *
                            </label>
                            <input
                              type="text"
                              name="billingZip"
                              value={formData.billingZip}
                              onChange={handleChange}
                              className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.billingZip ? 'border-red-500' : 'border-gray-300'
                                }`}
                              placeholder="e.g. 10001"
                            />
                            {formErrors.billingZip && (
                              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {formErrors.billingZip}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Pay at Restaurant Option */}
                  <div
                    className={`border-2 rounded-xl mb-4 transition-all cursor-pointer ${paymentMethod === 'CASH' ? 'border-orange-500 bg-orange-50' : 'border-gray-300 bg-white'
                      }`}
                    onClick={() => setPaymentMethod('CASH')}
                  >
                    <div className="p-4 sm:p-5 flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${paymentMethod === 'CASH' ? 'border-orange-600' : 'border-gray-300'
                        }`}>
                        {paymentMethod === 'CASH' && <div className="w-3 h-3 rounded-full bg-orange-600"></div>}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Pay at Restaurant</h3>
                        <p className="text-xs text-gray-500">Pay with cash or card at the counter</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side - Order Summary */}
          <div className="lg:w-[480px] lg:flex-shrink-0">
            <div className="lg:sticky lg:top-8 p-4 sm:p-6 lg:p-8">
              <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 border border-gray-100">
                <div className="flex items-center gap-3 mb-6 sm:mb-8 pb-4 border-b border-gray-200">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
                    <ShoppingBag className="text-white" size={20} />
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900">Order Summary</h2>
                    <p className="text-xs text-gray-500 mt-0.5">{cart.length} {cart.length === 1 ? 'item' : 'items'}</p>
                  </div>
                </div>

                <div className="max-h-[400px] overflow-y-auto mb-6 sm:mb-8 space-y-3">
                  {cart.length === 0 ? (
                    <div className="text-center py-12 bg-gray-50 rounded-xl">
                      <ShoppingBag className="mx-auto mb-3 text-gray-300" size={48} />
                      <p className="text-gray-500 text-sm font-medium">Your cart is empty</p>
                      <p className="text-gray-400 text-xs mt-1">Add items from the menu</p>
                    </div>
                  ) : (
                    cart.map(item => (
                      <div key={item.id} className="bg-gradient-to-br from-gray-50 to-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
                        <div className="flex gap-4">
                          {/* Product Image */}
                          <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-purple-50 rounded-xl flex items-center justify-center flex-shrink-0 overflow-hidden shadow-sm border border-gray-100">
                            {item.image ? (
                              <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                            ) : (
                              <span className="text-2xl">🍽️</span>
                            )}
                          </div>

                          {/* Item Details */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1 pr-2">
                                <h3 className="font-bold text-gray-900 text-sm leading-tight mb-1">{item.name}</h3>
                                <p className="text-xs text-gray-500 font-medium">${item.price.toFixed(2)} each</p>
                              </div>
                              <button
                                onClick={() => removeFromCart(item.id)}
                                className="w-7 h-7 cursor-pointer rounded-lg bg-red-50 text-red-400 hover:bg-red-100 hover:text-red-600 transition-all duration-200 flex items-center justify-center"
                                title="Remove item"
                              >
                                <X size={16} />
                              </button>
                            </div>

                            {/* Quantity Controls & Price */}
                            <div className="flex items-center justify-between mt-3">
                              <div className="flex items-center gap-2 bg-white rounded-lg border-2 border-gray-200 p-1">
                                <button
                                  onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                                  className="w-7 h-7 rounded-md bg-gray-50 hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all duration-200 text-gray-700"
                                >
                                  <Minus size={14} strokeWidth={3} />
                                </button>
                                <span className="font-bold text-gray-900 min-w-[2.5rem] text-center text-sm">{item.quantity}</span>
                                <button
                                  onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                  className="w-7 h-7 rounded-md bg-gray-50 hover:bg-orange-500 hover:text-white flex items-center justify-center transition-all duration-200 text-gray-700"
                                >
                                  <Plus size={14} strokeWidth={3} />
                                </button>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-gray-900 text-base">${(item.price * item.quantity).toFixed(2)}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-5 sm:p-6 mb-6 sm:mb-8 border border-orange-100">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-gray-700">
                      <span className="font-semibold text-sm">Subtotal</span>
                      <span className="font-bold text-base">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between items-center text-gray-700">
                      <span className="font-semibold text-sm">Tax (8%)</span>
                      <span className="font-bold text-base">${tax.toFixed(2)}</span>
                    </div>
                    <div className="h-px bg-gradient-to-r from-transparent via-gray-400 to-transparent my-3"></div>
                    <div className="flex justify-between items-center bg-white rounded-lg p-3 shadow-sm">
                      <span className="text-lg font-bold text-gray-900">Total</span>
                      <span className="text-2xl font-bold bg-gradient-to-r from-orange-500 to-red-500 bg-clip-text text-transparent">${total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={handleSubmit}
                  disabled={isSubmitting || cart.length === 0}
                  className={`w-full bg-gradient-to-r cursor-pointer from-orange-500 to-red-500 text-white py-3 sm:py-4 rounded-xl font-bold text-base sm:text-lg transition-all shadow-lg flex items-center justify-center gap-3 ${isSubmitting || cart.length === 0
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:from-orange-600 hover:to-red-600 hover:shadow-xl active:scale-95 transform hover:scale-[1.02]'
                    }`}
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      {paymentMethod === 'card' ? <CreditCard size={20} /> : <Check size={20} />}
                      {paymentMethod === 'card' ? 'Pay Now' : 'Place Dine-In Order'}
                    </>
                  )}
                </button>

                <div className="mt-4 sm:mt-6 text-center">
                  <p className="text-xs text-gray-500">
                    Secure checkout powered by SSL encryption
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DineInCheckoutPage() {
  return (
    <StripeProvider>
      <DineInCheckoutPageContent />
    </StripeProvider>
  );
}
