import React from 'react';
import { User, Phone, Mail } from 'lucide-react';

const CustomerInformation = ({ 
  orderDetails, 
  updateOrderDetails, 
  formErrors, 
  shouldShowField 
}) => {
  if (!shouldShowField('customer')) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-start items-start gap-4 mb-6">
        <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-2xl mr-4">
          <User className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">Customer Information</h3>
          <p className="text-gray-500">Enter your contact details</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Full Name */}
        <div className="w-full">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Full Name *
          </label>
          <div className="relative group">
            <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <User
                className="text-gray-400 group-focus-within:text-green-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="text"
              value={orderDetails.name || ""}
              onChange={(e) => updateOrderDetails({ name: e.target.value })}
              placeholder="Enter your full name"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                formErrors.name ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
            />
            {formErrors.name && (
              <p className="text-red-500 text-sm mt-2">{formErrors.name}</p>
            )}
          </div>
        </div>

        {/* Phone Number */}
        <div className="w-full">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Phone Number *
          </label>
          <div className="relative group">
            <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Phone
                className="text-gray-400 group-focus-within:text-green-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="tel"
              value={orderDetails.phone || ""}
              onChange={(e) => updateOrderDetails({ phone: e.target.value })}
              placeholder="Enter your phone number"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                formErrors.phone ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
            />
            {formErrors.phone && (
              <p className="text-red-500 text-sm mt-2">{formErrors.phone}</p>
            )}
          </div>
        </div>

        {/* Email - full width */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Email Address *
          </label>
          <div className="relative group">
            <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <Mail
                className="text-gray-400 group-focus-within:text-green-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="email"
              value={orderDetails.email || ""}
              onChange={(e) => updateOrderDetails({ email: e.target.value })}
              placeholder="Enter your email address"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                formErrors.email ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
            />
            {formErrors.email && (
              <p className="text-red-500 text-sm mt-2">{formErrors.email}</p>
            )}
          </div>
        </div>

        {/* Table Number - only for dine-in */}
        {shouldShowField('tableNumber') && (
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Table Number *
            </label>
            <input
              type="text"
              value={orderDetails.tableNumber || ""}
              onChange={(e) => updateOrderDetails({ tableNumber: e.target.value })}
              placeholder="Enter table number"
              className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                formErrors.tableNumber ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
            />
            {formErrors.tableNumber && (
              <p className="text-red-500 text-sm mt-2">{formErrors.tableNumber}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerInformation;
