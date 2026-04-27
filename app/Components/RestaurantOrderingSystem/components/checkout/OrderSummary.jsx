import React from 'react';
import { CreditCard, Banknote, Apple, CreditCard as CardIcon } from 'lucide-react';

const OrderSummary = ({ 
  getTotalPrice, 
  getTotalItems, 
  orderType, 
  orderSource, 
  paymentMethod, 
  setPaymentMethod, 
  handleSubmitOrder, 
  isSubmitting 
}) => {
  const subtotal = getTotalPrice();
  const tax = subtotal * 0.08;
  const deliveryFee = orderType === "delivery" ? (subtotal >= 25 ? 0 : 5.0) : 0;
  const total = subtotal + tax + deliveryFee;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 px-4 md:px-8 py-8 mb-8">
      <div className="flex flex-col md:flex-row justify-start items-start gap-4 mb-6">
        <div className="bg-gradient-to-r from-orange-500 to-red-500 p-4 rounded-2xl mr-6">
          <CreditCard className="text-white" size={20} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">Order Summary</h3>
          <p className="text-gray-500 text-lg">
            {getTotalItems()} items in your order
          </p>
          {orderSource && (
            <p className="text-sm text-gray-500">Source: {orderSource}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Order Details & Checkout */}
        <div className="space-y-8">
          <h4 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <span className="inline-block w-2 h-6 bg-blue-500 rounded-full mr-2"></span>
            Order Details
          </h4>

          {/* Order Type */}
          <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-blue-800 font-semibold text-lg">Order Type</span>
              <span className="text-blue-600 font-medium capitalize text-lg">
                {orderType}
              </span>
            </div>
          </div>

          {/* Pricing Breakdown */}
          <div className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <h5 className="text-lg font-semibold text-gray-800 mb-4">
              Price Breakdown
            </h5>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-base">Subtotal</span>
                <span className="font-semibold text-gray-800 text-base">
                  ${subtotal.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-base">Tax (8%)</span>
                <span className="font-semibold text-gray-800 text-base">
                  ${tax.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-base">
                  {orderType === "delivery" ? "Delivery Fee" : "Pickup Fee"}
                </span>
                <span className="font-semibold text-gray-800 text-base">
                  {orderType === "delivery" ? (subtotal >= 25 ? "Free" : "$5.00") : "Free"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 text-base">Payment</span>
                <span className="font-semibold text-gray-800 text-base capitalize">
                  {paymentMethod === "card" ? "Card" : paymentMethod}
                </span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-800">Total</span>
                  <span className="text-2xl font-bold text-orange-600">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="mt-4">
            <h5 className="text-md font-semibold text-gray-800 mb-3">
              Payment Method
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {/* Card Payment */}
              <div
                className={`p-4 border-2 rounded-2xl cursor-pointer transition-all duration-200 ${
                  paymentMethod === "card"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setPaymentMethod("card")}
              >
                <div className="flex flex-col items-center text-center">
                  <CardIcon
                    className={`mb-2 ${
                      paymentMethod === "card" ? "text-orange-500" : "text-gray-400"
                    }`}
                    size={24}
                  />
                  <span
                    className={`text-sm font-medium ${
                      paymentMethod === "card" ? "text-orange-600" : "text-gray-600"
                    }`}
                  >
                    Card
                  </span>
                </div>
              </div>

              {/* Cash Payment */}
              <div
                className={`p-4 border-2 rounded-2xl cursor-pointer transition-all duration-200 ${
                  paymentMethod === "cash"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setPaymentMethod("cash")}
              >
                <div className="flex flex-col items-center text-center">
                  <Banknote
                    className={`mb-2 ${
                      paymentMethod === "cash" ? "text-orange-500" : "text-gray-400"
                    }`}
                    size={24}
                  />
                  <span
                    className={`text-sm font-medium ${
                      paymentMethod === "cash" ? "text-orange-600" : "text-gray-600"
                    }`}
                  >
                    Cash
                  </span>
                </div>
              </div>

              {/* Apple Pay */}
              <div
                className={`p-4 border-2 rounded-2xl cursor-pointer transition-all duration-200 ${
                  paymentMethod === "apple"
                    ? "border-orange-500 bg-orange-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
                onClick={() => setPaymentMethod("apple")}
              >
                <div className="flex flex-col items-center text-center">
                  <Apple
                    className={`mb-2 ${
                      paymentMethod === "apple" ? "text-orange-500" : "text-gray-400"
                    }`}
                    size={24}
                  />
                  <span
                    className={`text-sm font-medium ${
                      paymentMethod === "apple" ? "text-orange-600" : "text-gray-600"
                    }`}
                  >
                    Apple Pay
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Checkout Button */}
          <button
            onClick={handleSubmitOrder}
            disabled={isSubmitting}
            className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 ${
              isSubmitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-lg hover:shadow-xl"
            }`}
          >
            {isSubmitting ? (
              <div className="flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                Processing...
              </div>
            ) : (
              `Place Order - $${total.toFixed(2)}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
