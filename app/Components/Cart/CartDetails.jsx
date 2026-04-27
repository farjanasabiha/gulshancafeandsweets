"use client";
import React, { useMemo } from "react";
import { X, Plus, Minus, ShoppingBag } from "lucide-react";
import { useRestaurantStore } from "../RestaurantOrderingSystem/store/restaurantStore";

export default function CartDetails() {
  const cartItems = useRestaurantStore((s) => s.cart);
  const updateQuantity = useRestaurantStore((s) => s.updateQuantity);
  const removeFromCart = useRestaurantStore((s) => s.removeFromCart);

  const removeItem = (id) => {
    removeFromCart(id);
  };

  const subtotal = useMemo(() => cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0), [cartItems]);
  const tax = subtotal * 0.08;
  const deliveryFee = subtotal > 25 ? 0 : 5.0;
  const total = subtotal + tax + deliveryFee;

  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-[#072f25] tracking-tight mb-2">Shopping Cart</h1>
          <p className="text-gray-600">{cartItems.length} items</p>
        </div>

        {cartItems.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-20 h-20 text-gray-300 mx-auto mb-4" />
            <h2 className="text-2xl font-semibold text-gray-800 mb-2">Your cart is empty</h2>
            <p className="text-gray-600 mb-6">Add items from our menu to get started</p>
            <a
              href="/menu"
              className="inline-block bg-[#072f25] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#0a4a3a] transition-colors"
            >
              Browse Menu
            </a>
          </div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              {cartItems.map((item) => (
                <div key={item.id} className="bg-white border border-gray-200 rounded-xl p-4 flex gap-4 shadow-sm hover:shadow-md transition">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-lg"
                  />

                  <div className="flex-1">
                    <div className="flex justify-between mb-2">
                      <h3 className="font-semibold text-lg text-[#072f25]">{item.name}</h3>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-gray-400 hover:text-red-600"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    <p className="text-[#f39f5a] font-semibold mb-3">${item.price.toFixed(2)}</p>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2   bg-green-950 text-white rounded-lg border border-black">
                        <button
                          onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                          className="p-2 hover:bg-gray-900 rounded-l-lg"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-4 font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="p-2 hover:bg-gray-900 rounded-r-lg"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <span className="font-bold text-[#072f25]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white border border-gray-200 rounded-xl p-6 sticky top-4 shadow-sm">
                <h2 className="text-xl font-bold text-[#072f25] mb-6">Order Summary</h2>

                {/* Totals */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-gray-700">
                    <span>Subtotal</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-gray-700">
                    <span>Tax</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-gray-700">
                    <span>Delivery</span>
                    <span>{deliveryFee === 0 ? "FREE" : `$${deliveryFee.toFixed(2)}`}</span>
                  </div>

                  <div className="border-t pt-3 flex justify-between text-lg font-bold text-[#072f25]">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>

                {deliveryFee > 0 && (
                  <p className="text-sm text-gray-600 mb-4 text-center">
                    Add ${(25 - subtotal).toFixed(2)} more for free delivery
                  </p>
                )}

                <a
                  href="/checkout"
                  className="block w-full bg-[#072f25] text-white text-center py-3 rounded-lg font-semibold hover:bg-[#0a4a3a] transition-colors"
                >
                  Proceed to Checkout
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
