"use client";
import React, { useState, useEffect, Suspense } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar,
  Users,
  MapPin,
  CreditCard,
  Check,
  AlertCircle,
  Clock,
  DollarSign,
  Sparkles,
  Star,
  HandPlatter,
  Lock,
  Loader2,
  UsersRound,
  Plus
} from "lucide-react";


import Image from "next/image";
import Link from "next/link";
import { useRestaurantStore } from "../Components/RestaurantOrderingSystem/store/restaurantStore";
import {
  useStripe,
  useElements,
  CardNumberElement,
  CardExpiryElement,
  CardCvcElement,
} from "@stripe/react-stripe-js";
import StripeProvider from "../Components/RestaurantOrderingSystem/components/StripeProvider";
import Navbar from "../Components/Common/Navbar";
import Footer from "../Components/Common/Footer";
import Topbar from "../Components/Common/Topbar";
import MobileBottomNav from "../Components/Common/MobileBottomNav";
import CartSidebar from "../Components/RestaurantOrderingSystem/components/CartSidebar";
import FoodItemCard from "../Components/RestaurantOrderingSystem/components/FoodItemCard";
import { useRouter, useSearchParams } from "next/navigation";

const FLOATING_VEGETABLES = [
  { image: "/images/imgi_64_testi-top-1-2.png" },
  { image: "/images/imgi_69_blog-1-2.png" },
  { image: "/images/imgi_63_testi-top-1-1.png" },
];

// Backend API URL - Update this to match your dashboard URL
const BACKEND_API_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://admin.gulshansweetsny.com";

const CateringFlowContent = () => {
  const router = useRouter();
  // Stripe hooks
  const stripe = useStripe();
  const elements = useElements();

  // Floting image
  const [floatingVeggies, setFloatingVeggies] = useState([]);

  useEffect(() => {
    const positions = [
      { x: 0, y: 70 }, // left side
      { x: 5, y: 15 }, // left side top
      { x: 85, y: 5 }, // right side top
    ];

    const initialVeggies = FLOATING_VEGETABLES.map((veg, i) => ({
      id: i,
      veggie: veg.image,
      x: positions[i].x,
      y: positions[i].y,
      scale: 0.8 + Math.random() * 0.4,
      animationDuration: 1.2 + Math.random() * 1.0,
    }));

    setFloatingVeggies(initialVeggies);
  }, []);
  const [currentStep, setCurrentStep] = useState(1);
  const searchParams = useSearchParams();
  const [isClient, setIsClient] = useState(false);
  const [customOrderOpen, setCustomOrderOpen] = useState(false);
  const [customOrder, setCustomOrder] = useState({
    items: "",
    guestNumber: "",
    date: "",
    customerName: "",
    phone: "",
    email: "",
    address: "",
  });
  const [orderData, setOrderData] = useState({
    menuItems: {},
    eventDate: "",
    eventTime: "",
    serviceType: "delivery",
    contactInfo: {
      name: "",
      email: "",
      phone: "",
      company: "",
    },
    cardholderName: "",
    billingCountry: "United States",
    billingZip: "",
    address: {
      street: "",
      city: "",
      state: "",
      zip: "",
    },
    specialRequests: "",
    paymentMethod: "card",
  });

  const [errors, setErrors] = useState({});
  const [orderConfirmed, setOrderConfirmed] = useState(false);
  const [confirmedOrderNumber, setConfirmedOrderNumber] = useState(null);
  const [pulseEffect, setPulseEffect] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentError, setPaymentError] = useState(null);
  const [cardComplete, setCardComplete] = useState(false);
  const [expiryComplete, setExpiryComplete] = useState(false);
  const [cvcComplete, setCvcComplete] = useState(false);
  const [banner, setBanner] = useState(null);

  // Dynamic menu data from API
  const [menuCategories, setMenuCategories] = useState({});
  const [menuLoading, setMenuLoading] = useState(true);
  const [menuError, setMenuError] = useState(null);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [calendarViewDate, setCalendarViewDate] = useState(null);

  // Global cart store
  const addToGlobalCart = useRestaurantStore((state) => state.addToCart);
  const getGlobalTotalItems = useRestaurantStore((state) => state.getTotalItems);
  const getGlobalTotalPrice = useRestaurantStore((state) => state.getTotalPrice);
  const setSidebarOpen = useRestaurantStore((state) => state.setSidebarOpen);
  const categoryDisplayNames = useRestaurantStore((state) => state.categoryDisplayNames);
  // Fetch menu items from backend
  useEffect(() => {
    const fetchMenuItems = async () => {
      try {
        setMenuLoading(true);
        const response = await fetch(`${BACKEND_API_URL}/api/menu?cateringOnly=true&limit=1000`);
        const data = await response.json();

        if (data.ok && data.menuItems) {
          // Group items by category
          const groupedCategories = {};

          data.menuItems
            .filter(item => item.isAvailable)
            .forEach(item => {
              const categoryKey = item.category.toLowerCase().replace(/\s+/g, '-');

              if (!groupedCategories[categoryKey]) {
                groupedCategories[categoryKey] = {
                  name: item.category,
                  items: []
                };
              }

              groupedCategories[categoryKey].items.push({
                id: item.id,
                name: item.name,
                price: item.price,
                minOrder: 10, // Minimum order for catering
                description: item.description,
                image: item.image
              });
            });

          setMenuCategories(groupedCategories);
        }
      } catch (error) {
        console.error('Error fetching menu:', error);
        setMenuError('Failed to load menu items');
      } finally {
        setMenuLoading(false);
      }
    };

    fetchMenuItems();
  }, []);

  // Pulse animation trigger
  useEffect(() => {
    const interval = setInterval(() => {
      setPulseEffect(true);
      setTimeout(() => setPulseEffect(false), 1000);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const stepParam = searchParams?.get('step');
    if (stepParam) {
      const s = parseInt(stepParam, 10);
      if (!isNaN(s)) {
        setCurrentStep(Math.max(1, Math.min(3, s)));
      }
    }
  }, [searchParams]);

  useEffect(() => {
    const handler = () => setCurrentStep(2);
    window.addEventListener('catering-continue', handler);
    return () => window.removeEventListener('catering-continue', handler);
  }, []);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const TAX_RATE = 0.08;
  const ADVANCE_PERCENTAGE = 0.4;

  const getMinDate = () => {
    const today = new Date();
    today.setDate(today.getDate() + 6);
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const formatYMD = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  const calculateTotals = () => {
    let subtotal = 0;
    Object.entries(orderData.menuItems).forEach(([itemId, quantity]) => {
      if (quantity > 0) {
        const item = findMenuItem(itemId);
        if (item) subtotal += item.price * quantity;
      }
    });

    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;
    const advancePayment = total * ADVANCE_PERCENTAGE;
    const balanceDue = total - advancePayment;

    return { subtotal, tax, total, advancePayment, balanceDue };
  };

  const findMenuItem = (itemId) => {
    for (const category of Object.values(menuCategories)) {
      const item = category.items.find((item) => item.id === itemId);
      if (item) return item;
    }
    return null;
  };

  const getTotalItemCount = () => {
    return Object.values(orderData.menuItems).reduce(
      (sum, qty) => sum + (qty || 0),
      0,
    );
  };

  const updateMenuQuantity = (itemId, quantity) => {
    setOrderData((prev) => ({
      ...prev,
      menuItems: {
        ...prev.menuItems,
        [itemId]: Math.max(0, quantity),
      },
    }));
  };

  const validateStep = (step) => {
    const newErrors = {};

    if (step === 1) {
      const totalItems = getTotalItemCount();
      if (totalItems < 1) {
        newErrors.menuItems = "Please add at least one item before continuing";
      }
    }

    if (step === 2) {
      if (!orderData.eventDate) {
        newErrors.eventDate = "Event date is required";
      } else {
        const eventDate = new Date(orderData.eventDate);
        const minDate = new Date(getMinDate());
        if (eventDate < minDate) {
          newErrors.eventDate = "Event must be at least 7 days in advance";
        }
      }
      if (!orderData.eventTime) {
        newErrors.eventTime = "Event time is required";
      }
      if (!orderData.contactInfo.name) {
        newErrors.contactName = "Contact name is required";
      }
      if (!orderData.contactInfo.email) {
        newErrors.contactEmail = "Email is required";
      }
      if (!orderData.contactInfo.phone) {
        newErrors.contactPhone = "Phone number is required";
      }
      if (orderData.serviceType === "delivery") {
        if (!orderData.address.street) {
          newErrors.addressStreet = "Street address is required for delivery";
        }
        if (!orderData.address.city) {
          newErrors.addressCity = "City is required for delivery";
        }
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => Math.min(prev + 1, 3));
    }
  };

  const prevStep = () => {
    setCurrentStep((prev) => Math.max(prev - 1, 1));
  };

  const isStep2Valid = () => {
    const minDate = new Date(getMinDate());
    const ed = !!orderData.eventDate && new Date(orderData.eventDate) >= minDate;
    const et = !!orderData.eventTime;
    const cn = !!orderData.contactInfo.name;
    const ce = !!orderData.contactInfo.email;
    const cp = !!orderData.contactInfo.phone;
    const addrOk =
      orderData.serviceType === "pickup"
        ? true
        : !!orderData.address.street && !!orderData.address.city;
    return ed && et && cn && ce && cp && addrOk;
  };

  const confirmOrder = async () => {
    if (!validateStep(2)) {
      setBanner({ type: 'error', message: 'Please complete required fields on Step 2.' });
      return;
    }

    // Check if payment method is card
    if (orderData.paymentMethod === "card") {
      // Check if Stripe is loaded
      if (!stripe || !elements) {
        setBanner({ type: 'error', message: 'Payment system is loading. Please wait a moment.' });
        return;
      }

      // Check if card is complete
      if (!cardComplete || !expiryComplete || !cvcComplete) {
        setPaymentError("Please complete your card details");
        setBanner({ type: 'error', message: 'Please complete your card details.' });
        const el = document.getElementById('payment-section'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
      }

      // Validate cardholder name
      if (!orderData.cardholderName.trim()) {
        setPaymentError("Cardholder name is required");
        setBanner({ type: 'error', message: 'Cardholder name is required.' });
        return;
      }

      // Validate billing ZIP
      if (!orderData.billingZip.trim()) {
        setPaymentError("Billing ZIP code is required");
        setBanner({ type: 'error', message: 'Billing ZIP code is required.' });
        return;
      }

      setIsSubmitting(true);
      setPaymentError(null);

      try {
        // Step 1: Create Payment Intent for advance payment (60%)
        const paymentIntentResponse = await fetch(
          "/api/create-payment-intent",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              amount: advancePayment,
              orderDetails: {
                name: orderData.contactInfo.name,
                email: orderData.contactInfo.email,
                phone: orderData.contactInfo.phone,
                eventDate: orderData.eventDate,
              },
            }),
          },
        );

        const paymentIntentData = await paymentIntentResponse.json();

        if (!paymentIntentResponse.ok) {
          throw new Error(
            paymentIntentData.error || "Failed to create payment intent",
          );
        }

        const { clientSecret } = paymentIntentData;

        // Step 2: Confirm the payment with Stripe
        const deliveryAddress =
          orderData.serviceType === "delivery"
            ? {
              line1: orderData.address.street,
              line2: orderData.address.apartment || "",
              city: orderData.address.city,
              state: orderData.address.state,
              postal_code: orderData.address.zip,
              country: "US",
            }
            : {};

        const { error, paymentIntent } = await stripe.confirmCardPayment(
          clientSecret,
          {
            payment_method: {
              card: elements.getElement(CardNumberElement),
              billing_details: {
                name: orderData.cardholderName || orderData.contactInfo.name,
                email: orderData.contactInfo.email,
                phone: orderData.contactInfo.phone,
                address: {
                  country:
                    orderData.billingCountry === "United States" ? "US" : "US",
                  postal_code: orderData.billingZip,
                },
              },
            },
          },
        );

        if (error) {
          // Payment failed
          console.error("Payment failed:", error);
          setPaymentError(error.message || "Payment could not be completed");
          setBanner({ type: 'error', message: `Payment failed: ${error.message}` });
          setIsSubmitting(false);
          return;
        }

        // Payment succeeded
        if (paymentIntent && paymentIntent.status === "succeeded") {
          console.log("Payment succeeded, creating order...");

          // Step 3: Create order in backend with payment info
          await createCateringOrder(paymentIntent.id);
          setBanner({ type: 'success', message: 'Payment succeeded. Order is being created.' });
        } else {
          throw new Error("Payment was not completed successfully");
        }
      } catch (error) {
        console.error("Payment processing failed:", error);
        setPaymentError(error.message);
        setBanner({ type: 'error', message: `Payment processing failed: ${error.message}` });
        setIsSubmitting(false);
      }
    } else {
      // For non-card payments, create order without payment processing
      await createCateringOrder(null);
    }
  };

  const createCateringOrder = async (paymentIntentId) => {
    try {
      // Calculate totals
      const { subtotal, tax, total, advancePayment, balanceDue } =
        calculateTotals();

      // Convert menuItems object to array with full details
      const items = [];
      Object.entries(menuCategories).forEach(([categoryKey, category]) => {
        category.items.forEach((menuItem) => {
          const quantity = orderData.menuItems[menuItem.id];
          if (quantity && quantity > 0) {
            items.push({
              name: menuItem.name,
              quantity: quantity,
              pricePerServing: menuItem.price,
              category: category.name,
            });
          }
        });
      });

      // Prepare order data for backend
      const orderPayload = {
        orderType: "CATERING",
        items: items,
        customerInfo: {
          name: orderData.contactInfo.name,
          email: orderData.contactInfo.email,
          phone: orderData.contactInfo.phone,
          company: orderData.contactInfo.company,
        },
        eventDetails: {
          eventDate: orderData.eventDate,
          eventTime: orderData.eventTime,
          eventType: orderData.eventType,
          specialRequests: orderData.specialRequests,
        },
        serviceType: orderData.serviceType.toUpperCase(),

        deliveryAddress:
          orderData.serviceType === "delivery"
            ? {
              street: orderData.address.street,
              apartment: orderData.address.apartment || "",
              city: orderData.address.city,
              state: orderData.address.state,
              zipCode: orderData.address.zip,
            }
            : null,
        pricing: {
          subtotal: subtotal,
          tax: tax,
          total: total,
          advancePayment: advancePayment,
          balanceDue: balanceDue,
        },
        paymentMethod: orderData.paymentMethod.toUpperCase(),
        paymentStatus: paymentIntentId ? "PAID" : "PENDING",
        stripePaymentIntentId: paymentIntentId,
      };

      console.log("Creating catering order:", orderPayload);

      const response = await fetch("/api/catering-orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(orderPayload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to create order");
      }

      console.log("Catering order created successfully:", result);
      setConfirmedOrderNumber(result.order?.orderNumber || null);
      setOrderConfirmed(true);
      setIsSubmitting(false);
    } catch (error) {
      console.error("Order creation failed:", error);
      setBanner({ type: 'error', message: `Order creation failed: ${error.message}. Please contact us.` });
      setIsSubmitting(false);
      throw error;
    }
  };

  const handleCardChange = (event) => {
    setCardComplete(event.complete);
    if (event.error) {
      setPaymentError(event.error.message);
    } else {
      setPaymentError(null);
    }
  };

  const handleExpiryChange = (event) => {
    setExpiryComplete(event.complete);
    if (event.error) {
      setPaymentError(event.error.message);
    } else {
      setPaymentError(null);
    }
  };

  const handleCvcChange = (event) => {
    setCvcComplete(event.complete);
    if (event.error) {
      setPaymentError(event.error.message);
    } else {
      setPaymentError(null);
    }
  };

  const { subtotal, tax, total, advancePayment, balanceDue } =
    calculateTotals();

  if (orderConfirmed) {
    return (
      <div className="pb-20 lg:pb-0">
        <Topbar />
        <Navbar />
        <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center px-4">
          <div className="relative bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-gray-200 p-8 text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
              <Check className="w-8 h-8 text-emerald-600" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Order Confirmed</h2>
            {confirmedOrderNumber && (
              <p className="text-gray-700 mb-4">
                Order Number:
                <span className="ml-2 px-2 py-1 rounded-lg bg-gray-100 font-mono font-bold text-gray-900">
                  {confirmedOrderNumber}
                </span>
              </p>
            )}
            <div className="grid grid-cols-2 gap-4 text-sm mt-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-500">Subtotal</p>
                <p className="font-bold text-gray-900">${subtotal.toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-500">Tax</p>
                <p className="font-bold text-gray-900">${tax.toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-500">Advance Paid</p>
                <p className="font-bold text-emerald-700">${advancePayment.toFixed(2)}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <p className="text-gray-500">Balance Due</p>
                <p className="font-bold text-gray-900">${balanceDue.toFixed(2)}</p>
              </div>
            </div>
            <div className="mt-6 flex items-center justify-center gap-3">
              <Link
                href={confirmedOrderNumber ? `/track-order?orderNumber=${encodeURIComponent(confirmedOrderNumber)}` : '/track-order'}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
              >
                Track Order
              </Link>
              <Link
                href="/"
                className="px-4 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-900 font-semibold transition-colors"
              >
                Go Home
              </Link>
            </div>
          </div>
        </div>
        <Footer />
        <MobileBottomNav />
      </div>
    );
  }

  return (
    <div className="pb-20 lg:pb-0">
      <Topbar />
      <Navbar />
      <div className="min-h-screen bg-gray-50 py-12">
        {/* Clean Header */}
        {banner && (
          <div className="max-w-7xl mx-auto px-4 mb-6">
            <div className={`${banner.type === 'error' ? 'bg-red-50 border border-red-200 text-red-700' : 'bg-emerald-50 border border-emerald-200 text-emerald-700'} rounded-xl p-4`}>
              {banner.message}
            </div>
          </div>
        )}
        <div className="max-w-7xl mx-auto px-4 mb-8">
          <div className="text-center">
            <h1 className="text-black font-extrabold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-3">
              Gulshan <span className="text-orange-600">Catering</span>
            </h1>
            <p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto">
              Perfect for weddings, corporate events, and special occasions
            </p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4">
          <div className="hidden lg:flex items-center justify-between mb-4">
            <div>
              {currentStep === 1 ? (
                <button
                  onClick={() => setCustomOrderOpen(true)}
                  className="px-6 cursor-pointer py-3 flex items-center space-x-3 rounded-lg bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition-colors"
                >
                  <span className=" font-bold uppercase">Custom Order</span>  <span><Plus /></span>
                </button>
              ) : (
                <button
                  onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
                  className={`${currentStep > 1 ? 'bg-orange-600 text-white hover:bg-orange-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'} px-4 py-2 rounded-lg font-semibold transition-colors`}
                >
                  Previous
                </button>
              )}
            </div>
            <div>
              <button
                onClick={() => nextStep()}
                disabled={currentStep === 2 && !isStep2Valid()}
                className={`px-4 cursor-pointer py-2 rounded-lg ${currentStep === 2 && !isStep2Valid() ? 'bg-orange-300 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700'} text-white font-semibold transition-colors flex items-center gap-2`}
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Step 1: Menu Selection */}
        {currentStep === 1 && (
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-1 gap-6">
              <div className="bg-white rounded-2xl px-4 py-4 md:p-6 border border-gray-200">

                {menuLoading ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="text-center">
                      <Loader2 className="w-12 h-12 animate-spin text-orange-500 mx-auto mb-4" />
                      <p className="text-gray-600">Loading menu items...</p>
                    </div>
                  </div>
                ) : menuError ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="text-center">
                      <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                      <p className="text-red-600">{menuError}</p>
                    </div>
                  </div>
                ) : Object.keys(menuCategories).length === 0 ? (
                  <div className="flex items-center justify-center py-16">
                    <div className="text-center">
                      <p className="text-gray-600">No menu items available</p>
                    </div>
                  </div>
                ) : (
                  (() => {
                    const allItems = Object.values(menuCategories).flatMap((cat) => cat.items);
                    return (
                      <>
                        <div className="grid gap-6 sm:gap-6 lg:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                          {allItems.map((item) => {
                            const itemCategory =
                              Object.keys(menuCategories).find((key) =>
                                menuCategories[key].items.some((mi) => mi.id === item.id),
                              ) || "unknown";
                            return (
                              <FoodItemCard
                                key={item.id}
                                item={item}
                                category={itemCategory}
                                categoryDisplayNames={categoryDisplayNames}
                                onAddToCart={(itm, cat) => {
                                  updateMenuQuantity(itm.id, (orderData.menuItems[itm.id] || 0) + 1);
                                  addToGlobalCart(itm, cat);
                                }}
                                showPromotionalBanner={false}
                                buttonText="ADD"
                                largeButton={true}
                              />
                            );
                          })}
                        </div>
                        <div className="mt-6">

                        </div>
                      </>
                    );
                  })()
                )}
              </div>
            </div>

            {/* Mobile Floating Cart Button */}
            {isClient && getGlobalTotalItems() > 0 && (
              <div
                onClick={() => setSidebarOpen(true)}
                className="fixed top-1/2 right-0 transform -translate-y-1/2 bg-orange-500 text-white pb-1 rounded-l-xl shadow-xl border border-r-0 backdrop-blur-2xl border-gray-200 z-40 cursor-pointer"
              >
                <div className="flex flex-col items-center px-2 py-2">
                  <div className="text-white font-bold text-sm">
                    {getGlobalTotalItems()} items
                  </div>
                  <div className="text-black bg-white px-2 py-1 rounded-xl font-bold text-sm">
                    {`$${(getGlobalTotalPrice() * 1.08).toFixed(2)}`}
                  </div>
                </div>
              </div>
            )}

            {/* Sidebar removed per design */}
          </div>
        )}

        {/* Step 2: Colorful Order Details */}
        {currentStep === 2 && (
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {/* Event Details */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                      <Calendar className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900">
                      Event Details
                    </h3>
                  </div>
                  <div className="grid md:grid-cols-2 gap-6">

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Event Date
                      </label>
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => {
                            const minDateStr = getMinDate();
                            const [minY, minM, minD] = minDateStr.split('-').map(Number);
                            const base = orderData.eventDate ? new Date(orderData.eventDate) : new Date(minY, minM - 1, minD);
                            setCalendarViewDate(new Date(base.getFullYear(), base.getMonth(), 1));
                            setCalendarOpen((prev) => !prev);
                          }}
                          className={`w-full px-4 py-3 border rounded-lg flex items-center justify-between text-left focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base ${errors.eventDate ? 'border-red-400 bg-red-50' : 'border-gray-300 bg-white'}`}
                        >
                          <span className={`font-semibold ${orderData.eventDate ? 'text-gray-900' : 'text-gray-500'}`}>
                            {orderData.eventDate ? new Date(orderData.eventDate).toLocaleDateString() : 'mm/dd/yyyy'}
                          </span>
                          <Calendar className="w-5 h-5 text-gray-500" />
                        </button>

                        {calendarOpen && (
                          <div className="absolute z-30 mt-2 w-80 bg-white rounded-xl shadow-xl border border-gray-200 p-3">
                            {(() => {
                              const minDateStr = getMinDate();
                              const [minY, minM, minD] = minDateStr.split('-').map(Number);
                              const minDateObj = new Date(minY, minM - 1, minD);
                              const view = calendarViewDate || minDateObj;
                              const start = new Date(view.getFullYear(), view.getMonth(), 1);
                              const end = new Date(view.getFullYear(), view.getMonth() + 1, 0);
                              const startWeekday = start.getDay();
                              const days = end.getDate();
                              const weeks = [];
                              let dayCounter = 1;
                              for (let r = 0; r < 6; r++) {
                                const row = [];
                                for (let c = 0; c < 7; c++) {
                                  const index = r * 7 + c;
                                  if (index < startWeekday || dayCounter > days) {
                                    row.push(null);
                                  } else {
                                    row.push(dayCounter++);
                                  }
                                }
                                weeks.push(row);
                              }
                              const monthName = start.toLocaleString('default', { month: 'long' });
                              return (
                                <div>
                                  <div className="flex items-center justify-between mb-2">
                                    <button
                                      type="button"
                                      className="p-2 rounded-md hover:bg-gray-100"
                                      onClick={() => setCalendarViewDate(new Date(view.getFullYear(), view.getMonth() - 1, 1))}
                                    >
                                      ↑
                                    </button>
                                    <div className="font-semibold text-gray-900">
                                      {monthName} {view.getFullYear()}
                                    </div>
                                    <button
                                      type="button"
                                      className="p-2 rounded-md hover:bg-gray-100"
                                      onClick={() => setCalendarViewDate(new Date(view.getFullYear(), view.getMonth() + 1, 1))}
                                    >
                                      ↓
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-7 text-xs font-semibold text-gray-500 mb-1">
                                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                                      <div key={`${d}-${i}`} className="text-center py-1">{d}</div>
                                    ))}
                                  </div>
                                  <div className="grid grid-cols-7 gap-1">
                                    {weeks.flat().map((d, i) => {
                                      if (!d) return <div key={i} className="h-9" />;
                                      const dateObj = new Date(view.getFullYear(), view.getMonth(), d);
                                      const disabled = dateObj < minDateObj;
                                      const selected = orderData.eventDate && formatYMD(dateObj) === orderData.eventDate;
                                      return (
                                        <button
                                          key={i}
                                          type="button"
                                          disabled={disabled}
                                          onClick={() => {
                                            const ymd = formatYMD(dateObj);
                                            setOrderData(prev => ({ ...prev, eventDate: ymd }));
                                            setErrors(prev => ({ ...prev, eventDate: undefined }));
                                            setCalendarOpen(false);
                                          }}
                                          className={`h-9 rounded-md text-sm ${disabled ? 'text-gray-300 bg-gray-50 cursor-not-allowed' : selected ? 'bg-orange-500 text-white hover:bg-orange-500' : 'text-gray-900 hover:bg-orange-100'}`}
                                        >
                                          {d}
                                        </button>
                                      );
                                    })}
                                  </div>
                                  <div className="flex items-center justify-between mt-2 text-xs text-gray-600">
                                    <button type="button" onClick={() => setOrderData(prev => ({ ...prev, eventDate: '' }))} className="hover:text-orange-600">Clear</button>
                                    <button type="button" onClick={() => setCalendarOpen(false)} className="hover:text-orange-600">Today</button>
                                  </div>
                                </div>
                              );
                            })()}
                          </div>
                        )}
                      </div>
                      {errors.eventDate && (
                        <p className="text-red-600 font-medium mt-2 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {errors.eventDate}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Event Time
                      </label>
                      <input
                        type="time"
                        value={orderData.eventTime}
                        onChange={(e) =>
                          setOrderData((prev) => ({
                            ...prev,
                            eventTime: e.target.value,
                          }))
                        }
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder-gray-500 text-gray-800 ${errors.eventTime
                          ? "border-red-400 bg-red-50"
                          : "border-gray-300 bg-white"
                          }`}
                      />
                      {errors.eventTime && (
                        <p className="text-red-600 font-medium mt-2 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {errors.eventTime}
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Service Type
                      </label>
                      <select
                        value={orderData.serviceType}
                        onChange={(e) =>
                          setOrderData((prev) => ({
                            ...prev,
                            serviceType: e.target.value,
                          }))
                        }
                        className="w-full px-4 py-3 border bg-white rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder-gray-500 text-gray-800"
                      >
                        <option value="delivery">Delivery Service</option>
                        <option value="pickup">Pickup</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900">Contact Information</h3>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    {/* Full Name */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Full Name
                      </label>
                      <input
                        type="text"
                        value={orderData.contactInfo.name}
                        onChange={(e) =>
                          setOrderData((prev) => ({
                            ...prev,
                            contactInfo: {
                              ...prev.contactInfo,
                              name: e.target.value,
                            },
                          }))
                        }
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder-gray-500 text-gray-800 ${errors.contactName
                          ? "border-red-400 bg-red-50"
                          : "border-gray-300 bg-white"
                          }`}
                        placeholder="Your full name"
                      />
                      {errors.contactName && (
                        <p className="text-red-600 font-medium mt-2 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {errors.contactName}
                        </p>
                      )}
                    </div>

                    {/* Company */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Company
                      </label>
                      <input
                        type="text"
                        value={orderData.contactInfo.company}
                        onChange={(e) =>
                          setOrderData((prev) => ({
                            ...prev,
                            contactInfo: {
                              ...prev.contactInfo,
                              company: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-4 py-3 border bg-white rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder-gray-500 text-gray-800"
                        placeholder="Company name (optional)"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Email
                      </label>
                      <input
                        type="email"
                        value={orderData.contactInfo.email}
                        onChange={(e) =>
                          setOrderData((prev) => ({
                            ...prev,
                            contactInfo: {
                              ...prev.contactInfo,
                              email: e.target.value,
                            },
                          }))
                        }
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder-gray-500 text-gray-800 ${errors.contactEmail
                          ? "border-red-400 bg-red-50"
                          : "border-gray-300 bg-white"
                          }`}
                        placeholder="your.email@example.com"
                      />
                      {errors.contactEmail && (
                        <p className="text-red-600 font-medium mt-2 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {errors.contactEmail}
                        </p>
                      )}
                    </div>

                    {/* Phone */}
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Phone
                      </label>
                      <input
                        type="tel"
                        value={orderData.contactInfo.phone}
                        onChange={(e) =>
                          setOrderData((prev) => ({
                            ...prev,
                            contactInfo: {
                              ...prev.contactInfo,
                              phone: e.target.value,
                            },
                          }))
                        }
                        className={`w-full px-4 py-3 border rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder-gray-500 text-gray-800 ${errors.contactPhone
                          ? "border-red-400 bg-red-50"
                          : "border-gray-300 bg-white"
                          }`}
                        placeholder="(555) 123-4567"
                      />
                      {errors.contactPhone && (
                        <p className="text-red-600 font-medium mt-2 flex items-center">
                          <AlertCircle className="w-4 h-4 mr-1" />
                          {errors.contactPhone}
                        </p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Delivery Address */}
                {orderData.serviceType === "delivery" && (
                  <div className="bg-white rounded-xl border border-gray-200 p-6">
                    <div className="flex items-center mb-6">
                      <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                        <MapPin className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="text-xl md:text-2xl font-bold text-gray-900">Delivery Address</h3>
                    </div>
                    <div className="space-y-6">
                      <div>
                        <label className="block text-sm font-bold text-gray-700 mb-3">
                          Street Address
                        </label>
                        <input
                          type="text"
                          value={orderData.address.street}
                          onChange={(e) =>
                            setOrderData((prev) => ({
                              ...prev,
                              address: {
                                ...prev.address,
                                street: e.target.value,
                              },
                            }))
                          }
                          className={`w-full px-4 py-3 border rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base ${errors.addressStreet
                            ? "border-red-400 bg-red-50"
                            : "border-gray-300 bg-white"
                            } placeholder:text-gray-500 text-gray-700`}
                          placeholder="123 Main Street"
                        />
                        {errors.addressStreet && (
                          <p className="text-red-600 font-medium mt-2 flex items-center">
                            <AlertCircle className="w-4 h-4 mr-1" />
                            {errors.addressStreet}
                          </p>
                        )}
                      </div>

                      <div className="grid md:grid-cols-3 gap-6">
                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-3">
                            City
                          </label>
                          <input
                            type="text"
                            value={orderData.address.city}
                            onChange={(e) =>
                              setOrderData((prev) => ({
                                ...prev,
                                address: {
                                  ...prev.address,
                                  city: e.target.value,
                                },
                              }))
                            }
                            className={`w-full px-4 py-3 border rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base ${errors.addressCity
                              ? "border-red-400 bg-red-50"
                              : "border-gray-300 bg-white"
                              } placeholder:text-gray-500 text-gray-700`}
                            placeholder="Your City"
                          />
                          {errors.addressCity && (
                            <p className="text-red-600 font-medium mt-2 flex items-center">
                              <AlertCircle className="w-4 h-4 mr-1" />
                              {errors.addressCity}
                            </p>
                          )}
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-3">
                            State
                          </label>
                          <input
                            type="text"
                            value={orderData.address.state}
                            onChange={(e) =>
                              setOrderData((prev) => ({
                                ...prev,
                                address: {
                                  ...prev.address,
                                  state: e.target.value,
                                },
                              }))
                            }
                            className="w-full px-4 py-3 border bg-white rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder:text-gray-500 text-gray-700"
                            placeholder="State"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-gray-700 mb-3">
                            ZIP Code
                          </label>
                          <input
                            type="text"
                            value={orderData.address.zip}
                            onChange={(e) =>
                              setOrderData((prev) => ({
                                ...prev,
                                address: {
                                  ...prev.address,
                                  zip: e.target.value,
                                },
                              }))
                            }
                            className="w-full px-4 py-3 border bg-white rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder:text-gray-500 text-gray-700"
                            placeholder="12345"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="  self-end">
                  <button
                    onClick={() => nextStep()}
                    disabled={currentStep === 2 && !isStep2Valid()}
                    className={` px-22 cursor-pointer py-2 rounded-lg ${currentStep === 2 && !isStep2Valid() ? 'bg-orange-300 cursor-not-allowed' : 'bg-orange-600 hover:bg-orange-700'} text-white font-semibold transition-colors flex items-center gap-2`}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {/* Special Requests */}
                {/* <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                      <Sparkles className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900">Special Requests</h3>
                  </div>
                  <textarea
                    value={orderData.specialRequests}
                    onChange={(e) =>
                      setOrderData((prev) => ({
                        ...prev,
                        specialRequests: e.target.value,
                      }))
                    }
                    rows={4}
                    className="w-full px-4 py-3 border bg-white rounded-lg focus:ring-4 focus:ring-orange-200 focus:border-orange-500 transition-all text-base placeholder:text-gray-500 text-gray-700"
                    placeholder="Any dietary restrictions, setup requirements, or special magic you'd like us to add..."
                  />
                </div> */}
              </div>

              {/* Colorful Summary Sidebar */}
              <div className="lg:col-span-1">
                <div className="bg-white rounded-xl p-6 sticky top-6 border border-gray-200">
                  <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                      <Star className="w-5 h-5 text-white fill-current" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold text-gray-900">Event Summary</h3>
                  </div>

                  <div className="space-y-4 text-lg">

                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-indigo-100">
                      <div className="flex justify-between items-center">
                        <div className="text-gray-600 font-medium flex items-center justify-center gap-2">
                          <Calendar />
                          <span>Date:</span>
                        </div>
                        <span className="font-bold text-purple-600">
                          {orderData.eventDate
                            ? new Date(orderData.eventDate).toLocaleDateString()
                            : "—"}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-indigo-100">
                      <div className="flex justify-between items-center">
                        <div className="text-gray-600 font-medium flex items-center justify-center gap-2">
                          <Clock />
                          <span>Time:</span>
                        </div>
                        <span className="font-bold text-pink-600">
                          {orderData.eventTime || "—"}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-2xl p-4 shadow-sm border border-indigo-100">
                      <div className="flex justify-between items-center">
                        <div className="text-gray-600 font-medium flex items-center justify-center gap-2">
                          <HandPlatter />
                          <span>Service:</span>
                        </div>
                        <span className="font-bold text-green-600 capitalize">
                          {orderData.serviceType}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4 mt-6 border border-gray-200">
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-700 font-medium">
                          Subtotal:
                        </span>
                        <span className="font-bold text-gray-900">
                          ${subtotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-700 font-medium">Tax:</span>
                        <span className="font-bold text-gray-900">
                          ${tax.toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between text-xl font-bold border-t border-gray-200 pt-3">
                        <span className="text-gray-900">Total:</span>
                        <span className="text-orange-600">
                          ${total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-orange-50 rounded-lg p-4 mt-4 border border-orange-200">
                    <div className="flex items-center mb-3">
                      <Clock className="w-6 h-6 text-yellow-600 mr-3" />
                      <span className="font-bold text-yellow-900">
                        ⏰ 5-Day Notice Required
                      </span>
                    </div>
                    <p className="text-yellow-800 font-medium">
                      All magical catering experiences must be ordered at least
                      5 days in advance! ✨
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Spectacular Review & Payment */}
        {currentStep === 3 && (
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-8">
                {/* Order Review */}
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                      <Check className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-bold text-gray-900">
                      Order Review
                    </h3>
                  </div>

                  {/* Selected Items */}
                  <div className="mb-8">
                    <h4 className="font-bold text-xl text-gray-800 mb-4 flex items-center">
                      Your Selected Menu Items
                    </h4>
                    <div className="space-y-3">
                      {Object.entries(orderData.menuItems).map(
                        ([itemId, quantity]) => {
                          if (quantity > 0) {
                            const item = findMenuItem(itemId);
                            if (item) {
                              return (
                                <div
                                  key={itemId}
                                  className="flex justify-between items-center py-4 px-4 bg-white rounded-xl shadow-sm border border-gray-200"
                                >
                                  <div className="flex items-center">
                                    <span className="text-2xl">
                                      {item.emoji}
                                    </span>
                                    <div>
                                      <span className="font-bold text-gray-900 text-md md:text-lg">
                                        {item.name}
                                      </span>
                                      <span className="text-orange-600 font-bold ml-3 bg-orange-100 px-3 py-1 rounded-full text-sm">
                                        x{quantity}
                                      </span>
                                    </div>
                                  </div>
                                  <span className="font-bold text-orange-600 text-md md:text-xl">
                                    ${(item.price * quantity).toFixed(2)}
                                  </span>
                                </div>
                              );
                            }
                          }
                          return null;
                        },
                      )}
                    </div>
                  </div>

                  {/* Event Details Review */}
                  <div className="border-t border-gray-200 pt-6">
                    <h4 className="font-bold text-xl text-gray-800 mb-4 flex items-center">
                      <Calendar className="w-5 h-5 text-orange-600 mr-2" />
                      Event Details
                    </h4>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <div className="text-blue-700 font-semibold flex items-start justify-start gap-2 mb-2">
                          <Calendar />
                          <span>Date & Time:</span>
                        </div>
                        <p className="text-blue-900 font-bold">
                          {new Date(orderData.eventDate).toLocaleDateString()}{" "}
                          at {orderData.eventTime}
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <div className="text-green-700 font-semibold flex items-start justify-start gap-2 mb-2">
                          <HandPlatter />
                          <span>Service Type:</span>
                        </div>
                        <p className="text-green-900 font-bold capitalize">
                          {orderData.serviceType}
                        </p>
                      </div>
                      <div className="bg-white rounded-xl p-4 border border-gray-200">
                        <div className="text-yellow-700 font-semibold flex items-start justify-start gap-2 mb-2">
                          <UsersRound />
                          <span>Contact:</span>
                        </div>
                        <p className="text-yellow-900 font-bold">
                          {orderData.contactInfo.name}
                        </p>
                      </div>
                    </div>

                    {orderData.serviceType === "delivery" && (
                      <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <span className="text-green-700 font-semibold">
                          🗺️ Delivery Address:
                        </span>
                        <div className="text-green-900 font-bold mt-1">
                          {orderData.address.street}
                          <br />
                          {orderData.address.city}, {orderData.address.state}{" "}
                          {orderData.address.zip}
                        </div>
                      </div>
                    )}

                    {orderData.specialRequests && (
                      <div className="mt-4 bg-gray-50 rounded-lg p-4 border border-gray-200">
                        <span className="text-yellow-700 font-semibold">
                          ✨ Special Requests:
                        </span>
                        <div className="text-yellow-900 font-medium italic mt-1">
                          {orderData.specialRequests}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment Method */}
                <div className="bg-gradient-to-br from-white via-orange-50 to-red-50 rounded-3xl shadow-xl p-5 border-2 border-white/50">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl flex items-center justify-center mr-4">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                      Payment Method
                    </h3>
                  </div>
                  <div className="space-y-4">
                    {[
                      {
                        value: "card",
                        label: "Card",
                        disabled: false,
                      },
                      // {
                      //   value: "check",
                      //   label: "🏦 Company Check",
                      //   disabled: true,
                      // },
                      // {
                      //   value: "invoice",
                      //   label: "📄 Net 30 Invoice",
                      //   disabled: true,
                      // },
                    ].map((option) => (
                      <label
                        key={option.value}
                        className={`flex items-center p-5 rounded-xl border-2 transition-all ${option.disabled
                          ? "cursor-not-allowed opacity-50 bg-gray-100 border-gray-200"
                          : orderData.paymentMethod === option.value
                            ? "bg-orange-50 border-orange-500 cursor-pointer"
                            : "bg-white border-gray-200 hover:border-gray-300 cursor-pointer"
                          }`}
                      >
                        <input
                          type="radio"
                          name="payment"
                          value={option.value}
                          checked={orderData.paymentMethod === option.value}
                          disabled={option.disabled}
                          onChange={(e) =>
                            setOrderData((prev) => ({
                              ...prev,
                              paymentMethod: e.target.value,
                            }))
                          }
                          className="mr-4 w-5 h-5 text-orange-600 focus:ring-orange-500"
                        />
                        <span
                          className={`font-semibold text-base ${orderData.paymentMethod === option.value
                            ? "text-orange-900"
                            : "text-gray-900"
                            }`}
                        >
                          {option.label}
                        </span>
                      </label>
                    ))}
                  </div>

                  {orderData.paymentMethod === "card" && (
                    <div className="mt-6 space-y-4">
                      {/* Card Input Section */}
                      <div id="payment-section" className="p-6 bg-white rounded-xl border border-gray-200 shadow-sm relative">
                        {isSubmitting && (
                          <div className="absolute inset-0 bg-white/70 flex items-center justify-center rounded-xl">
                            <Loader2 className="w-8 h-8 animate-spin text-orange-600" />
                          </div>
                        )}
                        <div className="flex items-center mb-6">
                          <div className="w-10 h-10 bg-orange-600 rounded-lg flex items-center justify-center mr-3">
                            <CreditCard className="w-5 h-5 text-white" />
                          </div>
                          <h4 className="text-lg font-bold text-gray-900">
                            Card Information
                          </h4>
                        </div>

                        <div className="space-y-5">
                          {/* Card Number */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Card Number *
                            </label>
                            <div className="relative">
                              <div className="p-4 border-2 border-gray-300 rounded-lg bg-white focus-within:border-gray-400 transition">
                                <CardNumberElement
                                  options={{
                                    style: {
                                      base: {
                                        fontSize: "18px",
                                        color: "#111827",
                                        fontWeight: "400",
                                        fontFamily:
                                          "system-ui, -apple-system, sans-serif",
                                        "::placeholder": {
                                          color: "#D1D5DB",
                                        },
                                      },
                                      invalid: {
                                        color: "#EF4444",
                                        iconColor: "#EF4444",
                                      },
                                    },
                                    placeholder: "Card number",
                                    showIcon: true,
                                  }}
                                  onChange={handleCardChange}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Expiry and CVC */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Expiry Date *
                              </label>
                              <div className="p-4 border-2 border-gray-300 rounded-lg bg-white focus-within:border-gray-400 transition">
                                <CardExpiryElement
                                  options={{
                                    style: {
                                      base: {
                                        fontSize: "18px",
                                        color: "#111827",
                                        fontWeight: "400",
                                        fontFamily:
                                          "system-ui, -apple-system, sans-serif",
                                        "::placeholder": {
                                          color: "#D1D5DB",
                                        },
                                      },
                                      invalid: {
                                        color: "#EF4444",
                                      },
                                    },
                                    placeholder: "MM / YY",
                                  }}
                                  onChange={handleExpiryChange}
                                />
                              </div>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                CVC *
                              </label>
                              <div className="p-4 border-2 border-gray-300 rounded-lg bg-white focus-within:border-gray-400 transition">
                                <CardCvcElement
                                  options={{
                                    style: {
                                      base: {
                                        fontSize: "18px",
                                        color: "#111827",
                                        fontWeight: "400",
                                        fontFamily:
                                          "system-ui, -apple-system, sans-serif",
                                        "::placeholder": {
                                          color: "#D1D5DB",
                                        },
                                      },
                                      invalid: {
                                        color: "#EF4444",
                                      },
                                    },
                                    placeholder: "CVC",
                                  }}
                                  onChange={handleCvcChange}
                                />
                              </div>
                            </div>
                          </div>

                          {/* Cardholder Name */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                              Cardholder Name *
                            </label>
                            <input
                              type="text"
                              placeholder="Full name on card"
                              value={orderData.cardholderName}
                              onChange={(e) =>
                                setOrderData((prev) => ({
                                  ...prev,
                                  cardholderName: e.target.value,
                                }))
                              }
                              className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-gray-400 outline-none transition text-gray-900 placeholder:text-gray-400"
                            />
                          </div>

                          {/* Country and ZIP */}
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                Country or Region *
                              </label>
                              <select
                                value={orderData.billingCountry}
                                onChange={(e) =>
                                  setOrderData((prev) => ({
                                    ...prev,
                                    billingCountry: e.target.value,
                                  }))
                                }
                                className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-gray-400 outline-none transition text-gray-900 bg-white appearance-none"
                                style={{
                                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
                                  backgroundPosition: "right 0.5rem center",
                                  backgroundRepeat: "no-repeat",
                                  backgroundSize: "1.5em 1.5em",
                                  paddingRight: "2.5rem",
                                }}
                              >
                                <option>United States</option>
                                <option>Canada</option>
                                <option>United Kingdom</option>
                                <option>Australia</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-2">
                                ZIP Code *
                              </label>
                              <input
                                type="text"
                                placeholder="ZIP"
                                value={orderData.billingZip}
                                onChange={(e) =>
                                  setOrderData((prev) => ({
                                    ...prev,
                                    billingZip: e.target.value,
                                  }))
                                }
                                className="w-full p-4 border-2 border-gray-300 rounded-lg focus:border-gray-400 outline-none transition text-gray-900 placeholder:text-gray-400"
                              />
                            </div>
                          </div>

                          {/* Error Message */}
                          {paymentError && (
                            <div className="flex items-start p-4 bg-red-50 border-2 border-red-200 rounded-lg">
                              <AlertCircle className="w-5 h-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
                              <p className="text-sm text-red-700 font-normal">
                                {paymentError}
                              </p>
                            </div>
                          )}

                          {/* Security Notice */}
                          <div className="flex items-center justify-center p-4 bg-gray-50 rounded-lg border border-gray-200">
                            <Lock className="w-4 h-4 text-gray-500 mr-2" />
                            <p className="text-sm text-gray-600 font-normal">
                              Secure and Encrypted by Stripe
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Payment Info Notice */}
                      <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                        <div className="flex items-center">
                          <Sparkles className="w-5 h-5 text-orange-600 mr-2" />
                          <p className="text-gray-800 font-medium text-sm">
                            You will be charged ${advancePayment.toFixed(2)}{" "}
                            (40% advance payment) today. Balance of $
                            {balanceDue.toFixed(2)} is due on the event day.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Spectacular Payment Summary */}
              <div className="lg:col-span-1">
                <div className="bg-gradient-to-br from-white via-pink-50 to-purple-50 rounded-3xl shadow-2xl p-6 sticky top-6 border-2 border-white/50">
                  <div className="flex items-center mb-6">
                    <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-purple-600 rounded-2xl flex items-center justify-center mr-3">
                      <DollarSign className="w-5 h-5 text-white" />
                    </div>
                    <h3 className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
                      💰 Payment
                    </h3>
                  </div>

                  <div className="space-y-4 mb-6">
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                      <div className="flex justify-between">
                        <span className="text-gray-600 font-medium">
                          Subtotal:
                        </span>
                        <span className="font-bold text-gray-900 text-lg">
                          ${subtotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
                      <div className="flex justify-between">
                        <span className="text-gray-600 font-medium">
                          Tax (8%):
                        </span>
                        <span className="font-bold text-gray-900 text-lg">
                          ${tax.toFixed(2)}
                        </span>
                      </div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                      <div className="flex justify-between text-xl font-bold">
                        <span className="text-gray-900">Total Amount:</span>
                        <span className="text-orange-600">
                          ${total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-green-800 text-lg">
                          💚 Advance Payment (40%):
                        </span>
                        <span className="text-3xl font-bold text-green-600">
                          ${advancePayment.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-green-700 font-medium flex items-center">
                        <Sparkles className="w-4 h-4 mr-2" />
                        Due today to secure your amazing event!
                      </p>
                    </div>

                    <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-gray-800 text-lg">
                          ⏳ Balance Due:
                        </span>
                        <span className="text-2xl font-bold text-gray-900">
                          ${balanceDue.toFixed(2)}
                        </span>
                      </div>
                      <p className="text-gray-600 font-medium">
                        Due on your special event day
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 p-6 bg-gray-50 rounded-lg border border-gray-200">
                    <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                      <Star className="w-5 h-5 mr-2 fill-current" />
                      Payment Terms
                    </h4>
                    <ul className="text-gray-700 font-medium space-y-2">
                      <li className="flex items-center">
                        <Check className="w-4 h-4 mr-2 text-green-600" />
                        40% advance payment required
                      </li>
                      <li className="flex items-center">
                        <Check className="w-4 h-4 mr-2 text-green-600" />
                        Balance due on event day
                      </li>
                      <li className="flex items-center">
                        <Check className="w-4 h-4 mr-2 text-green-600" />
                        Cancellation policy applies
                      </li>
                      <li className="flex items-center">
                        <Check className="w-4 h-4 mr-2 text-green-600" />
                        Service fees may apply for delivery
                      </li>
                    </ul>
                  </div>

                  <button
                    onClick={confirmOrder}
                    disabled={isSubmitting}
                    className={`w-full mt-8 bg-orange-600 hover:bg-orange-700 text-white py-4 px-6 rounded-xl font-bold text-lg shadow-lg flex items-center justify-center transition-all ${isSubmitting
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer"
                      }`}
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Processing Payment...
                      </>
                    ) : (
                      <>Confirm Order & Pay ${advancePayment.toFixed(2)}</>
                    )}
                  </button>
                  <p className="text-sm text-gray-500 mt-4 text-center font-medium">
                    ✨ By confirming, you agree to our terms of service and
                    cancellation policy ✨
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons removed */}
        {/* Custom Order Modal */}
        {customOrderOpen && (
          <div className="fixed inset-0 z-[1200] flex items-center justify-center">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setCustomOrderOpen(false)} />
            <div className="relative bg-white w-full max-w-2xl mx-4 rounded-3xl shadow-[0_20px_80px_rgba(0,0,0,0.35)] border border-gray-200">
              <div className="flex items-center justify-between p-6 border-b border-gray-100">
                <h3 className="text-2xl font-bold text-black">Custom Order Request</h3>
                <button
                  className="  w-10 h-10   rounded-full  cursor-pointer  bg-red-600 hover:bg-red-700 text-white shadow transition-colors"
                  onClick={() => setCustomOrderOpen(false)}
                >
                  ✕
                </button>
              </div>
              <div className="p-6 space-y-5">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Items</label>
                  <textarea
                    rows={3}
                    value={customOrder.items}
                    onChange={(e) => setCustomOrder((p) => ({ ...p, items: e.target.value }))}
                    className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                    placeholder="Describe items..."
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Guest Number</label>
                    <input
                      type="number"
                      value={customOrder.guestNumber}
                      onChange={(e) => setCustomOrder((p) => ({ ...p, guestNumber: e.target.value }))}
                      className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                      placeholder="Number of guests"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Date</label>
                    <input
                      type="date"
                      value={customOrder.date}
                      onChange={(e) => setCustomOrder((p) => ({ ...p, date: e.target.value }))}
                      className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                      placeholder="mm/dd/yyyy"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Customer Name</label>
                  <input
                    type="text"
                    value={customOrder.customerName}
                    onChange={(e) => setCustomOrder((p) => ({ ...p, customerName: e.target.value }))}
                    className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                    placeholder="Your full name"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Phone</label>
                    <input
                      type="tel"
                      value={customOrder.phone}
                      onChange={(e) => setCustomOrder((p) => ({ ...p, phone: e.target.value }))}
                      className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                      placeholder="Your phone number"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={customOrder.email}
                      onChange={(e) => setCustomOrder((p) => ({ ...p, email: e.target.value }))}
                      className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                      placeholder="Your email address"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Address</label>
                  <input
                    type="text"
                    value={customOrder.address}
                    onChange={(e) => setCustomOrder((p) => ({ ...p, address: e.target.value }))}
                    className="w-full px-4 py-3 border rounded-xl bg-white text-gray-900 placeholder-gray-500 border-gray-300 focus:ring-4 focus:ring-emerald-200 focus:border-emerald-500"
                    placeholder="Delivery address"
                  />
                </div>
              </div>
              <div className="p-6 border-t border-gray-100 bg-gray-50 rounded-b-3xl">
                <button
                  onClick={async () => {
                    try {
                      const payload = {
                        items: customOrder.items,
                        guestNumber: customOrder.guestNumber,
                        date: customOrder.date,
                        customerName: customOrder.customerName,
                        phone: customOrder.phone,
                        email: customOrder.email,
                        address: customOrder.address,
                      };
                      const res = await fetch(`${BACKEND_API_URL}/api/custom-orders`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(payload),
                      });
                      const data = await res.json();
                      if (!res.ok) {
                        setBanner({ type: 'error', message: data.error || 'Failed to submit custom order' });
                        return;
                      }
                      setBanner({ type: 'success', message: 'Custom order submitted successfully' });
                      setCustomOrder({
                        items: "",
                        guestNumber: "",
                        date: "",
                        customerName: "",
                        phone: "",
                        email: "",
                        address: "",
                      });
                      setCustomOrderOpen(false);
                    } catch (e) {
                      setBanner({ type: 'error', message: 'Unexpected error submitting custom order' });
                    }
                  }}
                  className="w-full py-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors"
                >
                  Submit Custom Order
                </button>
              </div>
            </div>
          </div>
        )}
        {/* Floating Vegetables */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden hidden xl:block">
          {floatingVeggies.map((veggie) => (
            <div
              key={veggie.id}
              className="absolute pointer-events-none opacity-80 hidden sm:block"
              style={{
                left: `${veggie.x}%`,
                top: `${veggie.y}%`,
                transform: `scale(${veggie.scale})`,
                animation: `float ${veggie.animationDuration}s ease-in-out infinite alternate`,
              }}
            >
              <Image
                src={veggie.veggie}
                alt="vegetable"
                height={150}
                width={150}
                className="max-w-[100px] md:max-w-[200px]"
              />
            </div>
          ))}
        </div>
        <CartSidebar />

        {/* Custom Mobile Bottom Nav for Catering */}
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 p-4 md:hidden flex items-center justify-between gap-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)]">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="flex flex-col items-center justify-center text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed min-w-[60px]"
          >
            <div className={`p-2 rounded-full ${currentStep === 1 ? 'bg-gray-100' : 'bg-orange-50 text-orange-600'}`}>
              <ChevronLeft className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium mt-1">Prev</span>
          </button>

          <button
            onClick={() => setCustomOrderOpen(true)}
            className="flex-1 flex items-center justify-center bg-gradient-to-r from-orange-600 to-orange-500 text-white rounded-xl py-3 px-4 shadow-lg hover:shadow-xl active:scale-95 transition-all"
          >
            <span className="text-sm font-bold">Custom Order</span>
          </button>

          <button
            onClick={nextStep}
            disabled={currentStep === 3 || (currentStep === 1 && getTotalItemCount() < 1) || (currentStep === 2 && !isStep2Valid())}
            className="flex flex-col items-center justify-center text-gray-600 disabled:opacity-30 disabled:cursor-not-allowed min-w-[60px]"
          >
            <div className={`p-2 rounded-full ${currentStep === 3 ? 'bg-gray-100' : 'bg-orange-50 text-orange-600'}`}>
              <ChevronRight className="w-5 h-5" />
            </div>
            <span className="text-xs font-medium mt-1">Next</span>
          </button>
        </div>

        {/* Mobile bottom bar removed as requested */}
      </div>
      <Footer />
    </div>
  );
};

// Wrap the component with StripeProvider
const CateringFlow = () => {
  return (
    <StripeProvider>
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
        <CateringFlowContent />
      </Suspense>
    </StripeProvider>
  );
};

export default CateringFlow;
