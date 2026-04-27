"use client";
import React, { useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://admin.gulshansweetsny.com";

const CustomOrderModal = ({ isOpen, onClose }) => {
  const [items, setItems] = useState("");
  const [guestNumber, setGuestNumber] = useState("");
  const [date, setDate] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !items.trim() ||
      !guestNumber ||
      !date ||
      !customerName.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !address.trim()
    ) {
      setError("All fields are required");
      return;
    }

    const payload = {
      items: items.trim(),
      guestNumber: parseInt(guestNumber),
      date: new Date(date).toISOString(),
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
    };

    try {
      setIsSubmitting(true);
      const res = await fetch(`${API_BASE_URL}/api/custom-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (data && data.ok) {
        setSuccess("Custom order submitted successfully");
        setItems("");
        setGuestNumber("");
        setDate("");
        setCustomerName("");
        setPhone("");
        setEmail("");
        setAddress("");
        setTimeout(() => {
          onClose();
        }, 800);
      } else {
        setError(data?.error || "Failed to submit custom order");
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[9999] flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-xl shadow-xl relative" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-black">Custom Order</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <span className="text-red-500 text-xl">✕</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 px-3 py-2 rounded-lg text-sm">
              {error}
            </div>
          )}
          {success && (
            <div className="bg-green-50 text-green-600 px-3 py-2 rounded-lg text-sm">
              {success}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Items
            </label>
            <textarea
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="Describe items..."
              className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300 min-h-24"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Guest Number
              </label>
              <input
                type="number"
                min="1"
                value={guestNumber}
                onChange={(e) => setGuestNumber(e.target.value)}
                placeholder="Number of guests"
                className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Date
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your full name"
                className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Your phone number"
                className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Your email address"
                className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Delivery address"
                className="w-full px-3 py-2 border rounded-lg text-black focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none border-gray-300"
              />
            </div>
          </div>

          <div className="pt-2">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Submitting..." : "Submit Custom Order"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomOrderModal;
