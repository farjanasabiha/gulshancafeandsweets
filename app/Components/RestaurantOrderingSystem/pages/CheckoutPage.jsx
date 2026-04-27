'use client';

import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import { CreditCard, Lock, ShoppingBag, Check, MapPin, Mail, Phone, User, Plus, Minus, X, AlertCircle, Package, Truck, MessageSquare } from 'lucide-react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import StripeProvider from '../components/StripeProvider';
import { useRestaurantStore } from '../store/restaurantStore';
import { isStripeConfigured } from '../config/stripe';
import { OrderService } from '../services/orderService';


function CheckoutPageContent() {

  const router = useRouter();
  // Get cart and actions from store
  const cart = useRestaurantStore((state) => state.cart);
  const updateQuantity = useRestaurantStore((state) => state.updateQuantity);
  const removeFromCart = useRestaurantStore((state) => state.removeFromCart);
  const getTotalPrice = useRestaurantStore((state) => state.getTotalPrice);
  const getTotalItems = useRestaurantStore((state) => state.getTotalItems);
  const orderDetails = useRestaurantStore((state) => state.orderDetails);
  const updateOrderDetails = useRestaurantStore((state) => state.updateOrderDetails);
  const submitOrder = useRestaurantStore((state) => state.submitOrder);

  const [formData, setFormData] = useState({
    fullname: '',
    company: '',
    email: '',
    phone: '',
    street: '',
    apartment: '',
    city: '',
    state: '',
    zipCode: '',
    specialNotes: '',
    coupon: '',
    // Card billing fields
    cardholderName: '',
    billingCountry: 'US',
    billingZip: ''
  });

  const [formErrors, setFormErrors] = useState({});
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [serviceType, setServiceType] = useState('DELIVERY'); // DELIVERY or PICKUP
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);

  // Coupon state
  const [couponData, setCouponData] = useState(null);
  const [couponError, setCouponError] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);

  const stripe = useStripe();
  const elements = useElements();

  // Calculate totals from cart
  const subtotal = getTotalPrice();
  const itemsCount = getTotalItems();
  const deliveryFee = (serviceType === 'DELIVERY') ? (subtotal > 25 ? 0 : 5.00) : 0;
  const tax = subtotal * 0.08;
  const tip = 0; // You can add tip input if needed
  const total = subtotal + deliveryFee + tax + tip;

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
    if (!formData.fullname.trim()) errors.fullname = 'Full name is required';
    if (!formData.email.trim()) errors.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email';
    }
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';

    // Address validation only for DELIVERY orders
    if (serviceType === 'DELIVERY') {
      if (!formData.street.trim()) errors.street = 'Street address is required';
      if (!formData.city.trim()) errors.city = 'City is required';
      if (!formData.state.trim()) errors.state = 'State is required';
      if (!formData.zipCode.trim()) errors.zipCode = 'ZIP code is required';
    }

    // Card billing validation
    if (paymentMethod === 'card') {
      if (!formData.cardholderName.trim()) errors.cardholderName = 'Cardholder name is required';
      if (!formData.billingZip.trim()) errors.billingZip = 'Billing ZIP code is required';
      if (!formData.billingCountry.trim()) errors.billingCountry = 'Country is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleApplyCoupon = async () => {
    const couponCode = formData.coupon.trim();
    if (!couponCode) {
      setCouponError('Please enter a coupon code');
      return;
    }

    setIsValidatingCoupon(true);
    setCouponError(null);

    try {
      const result = await OrderService.validateCoupon(couponCode, 'ONLINE', subtotal);

      if (result.valid) {
        setCouponData(result.coupon);
        setDiscountAmount(result.discountAmount || 0);
        setCouponError(null);
        toast.success(`✓ Coupon applied! You saved $${(result.discountAmount || 0).toFixed(2)}`);
      } else {
        setCouponData(null);
        setDiscountAmount(0);
        setCouponError(result.errors ? result.errors.join(', ') : 'Invalid coupon code');
      }
    } catch (error) {
      setCouponData(null);
      setDiscountAmount(0);
      setCouponError(error.message || 'Failed to validate coupon');
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const handleRemoveCoupon = () => {
    setCouponData(null);
    setDiscountAmount(0);
    setCouponError(null);
    setFormData({ ...formData, coupon: '' });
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

    setIsSubmitting(true);
    setPaymentError(null);

    try {
      // Update order details in store
      updateOrderDetails({
        name: formData.fullname,
        email: formData.email,
        phone: formData.phone,
        billingAddress: {
          street: formData.street,
          apartment: formData.apartment,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          country: 'USA'
        }
      });

      // Step 1: Create Payment Intent (ONLY when user clicks Place Order)
      const paymentIntentResponse = await fetch('/api/create-payment-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: total,
          orderDetails: {
            name: formData.fullname,
            email: formData.email,
            phone: formData.phone,
          },
        }),
      });

      const paymentIntentData = await paymentIntentResponse.json();

      if (!paymentIntentResponse.ok) {
        throw new Error(paymentIntentData.error || 'Failed to create payment intent');
      }

      const { clientSecret } = paymentIntentData;

      // Step 2: Confirm the payment with Stripe
      const billingAddress = serviceType === 'DELIVERY' ? {
        line1: formData.street,
        line2: formData.apartment || '',
        city: formData.city,
        state: formData.state,
        postal_code: formData.zipCode,
        country: 'US',
      } : {};

      const { error, paymentIntent } = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: formData.cardholderName || formData.fullname,
            email: formData.email,
            phone: formData.phone,
            address: {
              line1: serviceType === 'DELIVERY' ? formData.street : null,
              line2: serviceType === 'DELIVERY' ? formData.apartment : null,
              city: serviceType === 'DELIVERY' ? formData.city : null,
              state: serviceType === 'DELIVERY' ? formData.state : null,
              postal_code: formData.billingZip,
              country: formData.billingCountry,
            },
          },
        },
      });

      if (error) {
        // Payment failed - redirect to error page
        console.error('Payment failed:', error);
        const errorMessage = encodeURIComponent(error.message || 'Payment could not be completed');
        router.push(`/payment-failed?error=${error.code || 'payment_error'}&message=${errorMessage}`);
        setIsSubmitting(false);
        return;
      }

      // Log payment intent status for debugging
      console.log('Payment Intent Status:', paymentIntent?.status);
      console.log('Payment Intent:', paymentIntent);

      // Handle different payment statuses
      if (paymentIntent && paymentIntent.status === 'succeeded') {
        // Payment succeeded - now create order in backend
        console.log('Payment succeeded, creating order...');
        console.log('Payment Intent ID:', paymentIntent.id);

        try {
          const deliveryAddress = serviceType === 'DELIVERY' ? {
            street: formData.street,
            apartment: formData.apartment,
            city: formData.city,
            state: formData.state,
            zipCode: formData.zipCode,
          } : null;

          console.log('Cart before order creation:', cart);
          console.log('Service Type:', serviceType);
          console.log('Delivery Address:', deliveryAddress);

          const orderData = OrderService.prepareOrderData({
            cart,
            customerInfo: {
              fullName: formData.fullname,
              email: formData.email,
              phone: formData.phone,
              company: formData.company,
            },
            deliveryAddress,
            serviceType,
            couponCode: couponData ? formData.coupon : null,
            tip,
            paymentMethod: 'STRIPE',
            specialNotes: formData.specialNotes,
            // Billing information for card payments
            cardholderName: formData.cardholderName,
            billingCountry: formData.billingCountry,
            billingZip: formData.billingZip,
          });

          console.log('Prepared order data:', orderData);

          // Create order in backend
          console.log('Calling OrderService.createOrder...');
          const orderResponse = await OrderService.createOrder(orderData);

          console.log('Order response received:', orderResponse);

          if ((orderResponse.ok || orderResponse.success) && orderResponse.order) {
            console.log('Order created successfully!');

            // Create payment record in database
            try {
              console.log('============================================');
              console.log('📝 CREATING PAYMENT RECORD IN DATABASE');
              console.log('============================================');
              console.log('Payment data being sent:');
              console.log({
                orderId: orderResponse.order.id,
                amount: total,
                currency: 'usd',
                method: 'CARD',
                stripePaymentId: paymentIntent.id,
                paymentIntentId: paymentIntent.id,
                cardholderName: formData.cardholderName,
                billingCountry: formData.billingCountry,
                billingZipCode: formData.billingZip,
              });
              console.log('--------------------------------------------');

              const paymentResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://admin.gulshansweetsny.com'}/api/payments`, {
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

              console.log('--------------------------------------------');
              console.log('📥 PAYMENT API RESPONSE STATUS:', paymentResponse.status);
              console.log('Response OK:', paymentResponse.ok);

              const paymentData = await paymentResponse.json();

              console.log('--------------------------------------------');
              console.log('📦 PAYMENT API RESPONSE DATA:');
              console.log(JSON.stringify(paymentData, null, 2));
              console.log('============================================');

              if (paymentResponse.ok && paymentData.payment) {
                console.log('✅ Payment record created successfully!');
                console.log('Payment ID:', paymentData.payment.id);

                // Update payment status to SUCCEEDED
                console.log('');
                console.log('============================================');
                console.log('🔄 UPDATING PAYMENT STATUS TO SUCCEEDED');
                console.log('============================================');
                console.log('Payment ID:', paymentData.payment.id);
                console.log('New Status: SUCCEEDED');
                console.log('--------------------------------------------');

                const updateResponse = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'https://admin.gulshansweetsny.com'}/api/payments/${paymentData.payment.id}`, {
                  method: 'PUT',
                  headers: {
                    'Content-Type': 'application/json',
                  },
                  body: JSON.stringify({
                    status: 'SUCCEEDED',
                  }),
                });

                console.log('--------------------------------------------');
                console.log('📥 PAYMENT UPDATE API RESPONSE STATUS:', updateResponse.status);
                console.log('Response OK:', updateResponse.ok);

                const updateData = await updateResponse.json();

                console.log('--------------------------------------------');
                console.log('📦 PAYMENT UPDATE API RESPONSE DATA:');
                console.log(JSON.stringify(updateData, null, 2));
                console.log('============================================');

                if (updateResponse.ok) {
                  console.log('✅ Payment status updated to SUCCEEDED!');
                } else {
                  console.error('❌ Failed to update payment status:', updateData);
                }
              } else {
                console.error('❌ Payment record creation failed!');
                console.error('Response:', paymentData);
              }
            } catch (paymentError) {
              console.error('============================================');
              console.error('❌ ERROR CREATING PAYMENT RECORD');
              console.error('============================================');
              console.error('Error message:', paymentError.message);
              console.error('Error details:', paymentError);
              console.error('============================================');
            }

            // Clear cart after successful order
            const { clearCart } = useRestaurantStore.getState();
            clearCart();

            // Redirect to success page with backend order ID
            console.log('');
            console.log('============================================');
            console.log('🚀 REDIRECTING TO CONFIRMATION PAGE');
            console.log('============================================');
            console.log('Order ID:', orderResponse.order.id);
            console.log('Order Number:', orderResponse.order.orderNumber);
            console.log('Payment Intent ID:', paymentIntent.id);
            console.log('============================================');

            router.push(`/confirmation?orderId=${orderResponse.order.id}&orderNumber=${orderResponse.order.orderNumber}&payment_intent=${paymentIntent.id}`);
          } else {
            console.error('Order response invalid:', orderResponse);
            throw new Error('Failed to create order in system');
          }
        } catch (orderError) {
          console.error('Order creation failed:', orderError);
          console.error('Error stack:', orderError.stack);
          // Payment succeeded but order creation failed
          toast.error(`Order creation failed: ${orderError.message}. Payment ID: ${paymentIntent.id}. Please contact support.`);
          const errorMessage = encodeURIComponent(orderError.message || 'Payment processed but order creation failed. Please contact support with payment ID: ' + paymentIntent.id);
          router.push(`/payment-failed?error=order_creation_error&message=${errorMessage}&payment_intent=${paymentIntent.id}`);
          setIsSubmitting(false);
        }
      } else if (paymentIntent && paymentIntent.status === 'processing') {
        // Payment is processing - wait and check again
        console.log('Payment is processing, waiting for completion...');
        setPaymentError('Payment is being processed. Please wait...');

        // Poll for payment status
        let attempts = 0;
        const maxAttempts = 10;
        const pollInterval = 2000; // 2 seconds

        const checkPaymentStatus = async () => {
          attempts++;
          console.log(`Checking payment status (attempt ${attempts}/${maxAttempts})...`);

          try {
            const response = await fetch('/api/check-payment-status', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ paymentIntentId: paymentIntent.id }),
            });

            const data = await response.json();
            console.log('Payment status check result:', data);

            if (data.status === 'succeeded') {
              console.log('Payment succeeded after processing!');
              // Retry the order creation flow
              window.location.reload(); // Or trigger handleSubmit again
            } else if (data.status === 'requires_action') {
              setPaymentError('Additional authentication required. Please complete the payment.');
              setIsSubmitting(false);
            } else if (data.status === 'failed' || data.status === 'canceled') {
              const errorMessage = encodeURIComponent('Payment was not completed successfully.');
              router.push(`/payment-failed?error=payment_failed&message=${errorMessage}`);
              setIsSubmitting(false);
            } else if (attempts < maxAttempts) {
              // Still processing, check again
              setTimeout(checkPaymentStatus, pollInterval);
            } else {
              // Max attempts reached
              const errorMessage = encodeURIComponent('Payment is taking longer than expected. Please check your email for confirmation or contact support.');
              router.push(`/payment-failed?error=timeout&message=${errorMessage}&payment_intent=${paymentIntent.id}`);
              setIsSubmitting(false);
            }
          } catch (error) {
            console.error('Error checking payment status:', error);
            if (attempts < maxAttempts) {
              setTimeout(checkPaymentStatus, pollInterval);
            } else {
              const errorMessage = encodeURIComponent('Unable to verify payment status. Please contact support.');
              router.push(`/payment-failed?error=verification_failed&message=${errorMessage}`);
              setIsSubmitting(false);
            }
          }
        };

        // Start polling
        setTimeout(checkPaymentStatus, pollInterval);
      } else if (paymentIntent && paymentIntent.status === 'requires_action') {
        // 3D Secure or additional authentication required
        console.log('Payment requires additional authentication');
        setPaymentError('Additional authentication required. Please complete the verification and try again.');
        setIsSubmitting(false);
      } else if (paymentIntent && paymentIntent.status === 'requires_capture') {
        // Payment authorized but needs to be captured
        console.log('Payment requires capture');
        const errorMessage = encodeURIComponent('Payment authorization successful but requires manual processing. Please contact support.');
        router.push(`/payment-failed?error=requires_capture&message=${errorMessage}&payment_intent=${paymentIntent.id}`);
        setIsSubmitting(false);
      } else if (paymentIntent && (paymentIntent.status === 'canceled' || paymentIntent.status === 'failed')) {
        // Payment was canceled or failed
        console.log('Payment canceled or failed:', paymentIntent.status);
        const errorMessage = encodeURIComponent(`Payment ${paymentIntent.status}. Please try again.`);
        router.push(`/payment-failed?error=payment_${paymentIntent.status}&message=${errorMessage}`);
        setIsSubmitting(false);
      } else {
        // Unknown or unexpected status
        console.error('Unexpected payment status:', paymentIntent?.status);
        const errorMessage = encodeURIComponent(`Payment status: ${paymentIntent?.status || 'unknown'}. Please contact support if you were charged.`);
        router.push(`/payment-failed?error=unknown_status&message=${errorMessage}&payment_intent=${paymentIntent?.id || 'none'}`);
        setIsSubmitting(false);
      }
    } catch (error) {
      // Network or server error - redirect to error page
      console.error('Payment error:', error);
      console.error('Error details:', error.message);
      console.error('Error stack:', error.stack);
      toast.error(`Payment error: ${error.message}`);
      const errorMessage = encodeURIComponent(error.message || 'An unexpected error occurred');
      router.push(`/payment-failed?error=server_error&message=${errorMessage}`);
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
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">Complete Your Order</h1>
              </div>

              {/* Service Type Selection */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <Package className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Service Type</h2>
                    <p className="text-xs text-gray-500">Choose how you want to receive your order</p>
                  </div>
                </div>

                {/* Marketing Banner */}
                <div className="mb-6 bg-green-100 border border-green-200 rounded-lg p-3 text-center shadow-sm animate-pulse">
                  <p className="text-sm sm:text-base font-bold text-green-800 flex items-center justify-center gap-2">
                    <span>👉</span>
                    <span>🚚</span>
                    FREE Delivery on Orders Over $25!
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  {/* Delivery Option */}
                  <div
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${serviceType === 'DELIVERY'
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-300 bg-white hover:border-gray-400'
                      }`}
                    onClick={() => setServiceType('DELIVERY')}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${serviceType === 'DELIVERY' ? 'border-orange-600' : 'border-gray-300'
                          }`}
                      >
                        {serviceType === 'DELIVERY' && <div className="w-3 h-3 rounded-full bg-orange-600"></div>}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Truck size={20} className={serviceType === 'DELIVERY' ? 'text-orange-600' : 'text-gray-600'} />
                          <h3 className="font-bold text-gray-900">Delivery</h3>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Delivered to your address</p>
                        <p className="text-xs font-semibold text-orange-600 mt-1">Fee: $5.00</p>
                      </div>
                    </div>
                  </div>

                  {/* Pickup Option */}
                  <div
                    className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${serviceType === 'PICKUP'
                      ? 'border-orange-500 bg-orange-50 shadow-md'
                      : 'border-gray-300 bg-white hover:border-gray-400'
                      }`}
                    onClick={() => setServiceType('PICKUP')}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${serviceType === 'PICKUP' ? 'border-orange-600' : 'border-gray-300'
                          }`}
                      >
                        {serviceType === 'PICKUP' && <div className="w-3 h-3 rounded-full bg-orange-600"></div>}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <Package size={20} className={serviceType === 'PICKUP' ? 'text-orange-600' : 'text-gray-600'} />
                          <h3 className="font-bold text-gray-900">Pickup</h3>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Pickup from restaurant</p>
                        <p className="text-xs font-semibold text-green-600 mt-1">Fee: FREE</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-600 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <User className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Contact Information</h2>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      name="fullname"
                      value={formData.fullname}
                      onChange={handleChange}
                      className={`w-full px-3 sm:px-4 py-2 font-semibold text-black sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.fullname ? 'border-red-500' : 'border-gray-300'
                        }`}
                      placeholder="John Doe"
                    />
                    {formErrors.fullname && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle size={12} />
                        {formErrors.fullname}
                      </p>
                    )}
                  </div>

                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Company (Optional)
                    </label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      className="w-full px-3 sm:px-4 py-2 font-semibold text-black sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition text-sm sm:text-base"
                      placeholder="Your Company"
                    />
                  </div>

                  <div className="col-span-1 sm:col-span-1">
                    <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 py-2 font-semibold text-black sm:py-3 pl-9 sm:pl-11 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.email ? 'border-red-500' : 'border-gray-300'
                          }`}
                        placeholder="john@example.com"
                      />
                      {formErrors.email && (
                        <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {formErrors.email}
                        </p>
                      )}
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    </div>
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

              {/* Delivery Address - Only show for DELIVERY */}
              {serviceType === 'DELIVERY' && (
                <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                  <div className="flex items-center mb-4 sm:mb-6">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                      <MapPin className="text-white" size={18} />
                    </div>
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-gray-900">Delivery Address</h2>
                    </div>
                  </div>

                  <div className="space-y-3 sm:space-y-4 lg:space-y-5">
                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                        Street Address *
                      </label>
                      <input
                        type="text"
                        name="street"
                        value={formData.street}
                        onChange={handleChange}
                        className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.street ? 'border-red-500' : 'border-gray-300'
                          }`}
                        placeholder="123 Main Street"
                      />
                      {formErrors.street && (
                        <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                          <AlertCircle size={12} />
                          {formErrors.street}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                        Apartment, Suite, etc. (Optional)
                      </label>
                      <input
                        type="text"
                        name="apartment"
                        value={formData.apartment}
                        onChange={handleChange}
                        className="w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base"
                        placeholder="Apt 4B"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-6 gap-3 sm:gap-4">
                      <div className="col-span-1 sm:col-span-3">
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                          City *
                        </label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.city ? 'border-red-500' : 'border-gray-300'
                            }`}
                          placeholder="New York"
                        />
                        {formErrors.city && (
                          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                            <AlertCircle size={12} />
                            {formErrors.city}
                          </p>
                        )}
                      </div>

                      <div className="col-span-1 sm:col-span-2">
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                          State *
                        </label>
                        <input
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.state ? 'border-red-500' : 'border-gray-300'
                            }`}
                          placeholder="NY"
                        />
                        {formErrors.state && (
                          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                            <AlertCircle size={12} />
                            {formErrors.state}
                          </p>
                        )}
                      </div>

                      <div className="col-span-1 sm:col-span-1">
                        <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                          ZIP *
                        </label>
                        <input
                          type="text"
                          name="zipCode"
                          value={formData.zipCode}
                          onChange={handleChange}
                          className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.zipCode ? 'border-red-500' : 'border-gray-300'
                            }`}
                          placeholder="10001"
                        />
                        {formErrors.zipCode && (
                          <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                            <AlertCircle size={12} />
                            {formErrors.zipCode}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Special Message / Notes */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <MessageSquare className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Special Instructions</h2>
                    <p className="text-xs text-gray-500">Optional - Any special requests or notes for your order</p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs sm:text-sm font-semibold text-gray-700 mb-2">
                    Order Notes (Optional)
                  </label>
                  <textarea
                    name="specialNotes"
                    value={formData.specialNotes}
                    onChange={handleChange}
                    rows={4}
                    className="w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition text-sm sm:text-base resize-none"
                    placeholder="e.g., Extra spicy, no onions, call when you arrive, etc."
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    💡 Let us know about any dietary restrictions, allergies, or special preferences
                  </p>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 lg:p-8 mb-4 sm:mb-6 border border-gray-200">
                <div className="flex items-center mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center mr-2 sm:mr-3">
                    <CreditCard className="text-white" size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg sm:text-xl font-bold text-gray-900">Payment Method</h2>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Card Option with Radio Button */}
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
                        <h3 className="font-semibold text-gray-900 text-sm sm:text-base">Card</h3>
                      </div>
                    </div>
                  </div>

                  {/* Card Input - Shows CardElement */}
                  {paymentMethod === 'card' && (
                    <div className="border-2 border-gray-300 rounded-xl p-4 sm:p-6 bg-white">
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
                              ZIP Code *
                            </label>
                            <input
                              type="text"
                              name="billingZip"
                              value={formData.billingZip}
                              onChange={handleChange}
                              className={`w-full px-3 sm:px-4 font-semibold text-black py-2 sm:py-3 border rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent transition text-sm sm:text-base ${formErrors.billingZip ? 'border-red-500' : 'border-gray-300'
                                }`}
                              placeholder="ZIP"
                            />
                            {formErrors.billingZip && (
                              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                                <AlertCircle size={12} />
                                {formErrors.billingZip}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 text-gray-500">
                          <Lock size={14} />
                          <span className="text-xs">Secure and Encrypted by Stripe</span>
                        </div>
                      </div>
                    </div>
                  )}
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
                      <span className="font-semibold text-sm">{serviceType === 'DELIVERY' ? 'Delivery Fee' : 'Pickup Fee'}</span>
                      <span className="font-bold text-base">{deliveryFee > 0 ? `${deliveryFee.toFixed(2)}` : 'FREE'}</span>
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
                      Processing Payment...
                    </>
                  ) : (
                    <>
                      <Check size={20} />
                      Place Order ${total.toFixed(2)}
                    </>
                  )}
                </button>

                <div className="mt-4 sm:mt-6 flex items-center justify-center gap-4 text-gray-500">
                  <Lock size={16} />
                  <p className="text-xs">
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

export default function CheckoutPage() {
  return (
    <StripeProvider>
      <CheckoutPageContent />
    </StripeProvider>
  );
}
