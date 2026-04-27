import React from 'react';
import { CreditCard, User, Phone, Mail, MapPin } from 'lucide-react';

const BillingAddress = ({ 
  orderDetails, 
  handleBillingPersonalInfoChange, 
  handleBillingAddressChange, 
  formErrors, 
  orderSource 
}) => {
  if (orderSource !== 'catering') return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-8">
      <div className="flex flex-col md:flex-row justify-start items-start gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-3 rounded-2xl mr-4">
          <CreditCard className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-xl font-bold text-gray-800">Billing Address</h3>
          <p className="text-gray-500">Enter your billing information</p>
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
                className="text-gray-400 group-focus-within:text-blue-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="text"
              value={orderDetails.name || ""}
              onChange={(e) => handleBillingPersonalInfoChange("name", e.target.value)}
              placeholder="Enter your full name"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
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
                className="text-gray-400 group-focus-within:text-blue-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="tel"
              value={orderDetails.phone || ""}
              onChange={(e) => handleBillingPersonalInfoChange("phone", e.target.value)}
              placeholder="Enter your phone number"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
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
                className="text-gray-400 group-focus-within:text-blue-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="email"
              value={orderDetails.email || ""}
              onChange={(e) => handleBillingPersonalInfoChange("email", e.target.value)}
              placeholder="Enter your email address"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                formErrors.email ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
            />
            {formErrors.email && (
              <p className="text-red-500 text-sm mt-2">{formErrors.email}</p>
            )}
          </div>
        </div>

        {/* Street Address - full width */}
        <div className="md:col-span-2">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Street Address *
          </label>
          <div className="relative group">
            <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <MapPin
                className="text-gray-400 group-focus-within:text-blue-500 transition-colors"
                size={20}
              />
            </span>
            <input
              type="text"
              value={orderDetails.billingAddress?.street || ""}
              onChange={(e) => handleBillingAddressChange("street", e.target.value)}
              placeholder="Enter your street address"
              className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                formErrors.billingStreet ? "border-red-300 bg-red-50" : "border-gray-200"
              }`}
            />
            {formErrors.billingStreet && (
              <p className="text-red-500 text-sm mt-2">{formErrors.billingStreet}</p>
            )}
          </div>
        </div>

        {/* City */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            City *
          </label>
          <input
            type="text"
            value={orderDetails.billingAddress?.city || ""}
            onChange={(e) => handleBillingAddressChange("city", e.target.value)}
            placeholder="Enter city"
            className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
              formErrors.billingCity ? "border-red-300 bg-red-50" : "border-gray-200"
            }`}
          />
          {formErrors.billingCity && (
            <p className="text-red-500 text-sm mt-2">{formErrors.billingCity}</p>
          )}
        </div>

        {/* State */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            State *
          </label>
          <select
            value={orderDetails.billingAddress?.state || ""}
            onChange={(e) => handleBillingAddressChange("state", e.target.value)}
            className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
              formErrors.billingState ? "border-red-300 bg-red-50" : "border-gray-200"
            }`}
          >
            <option value="">Select State</option>
            <option value="CA">California</option>
            <option value="NY">New York</option>
            <option value="TX">Texas</option>
            <option value="FL">Florida</option>
            {/* Add more states as needed */}
          </select>
          {formErrors.billingState && (
            <p className="text-red-500 text-sm mt-2">{formErrors.billingState}</p>
          )}
        </div>

        {/* ZIP */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            ZIP Code *
          </label>
          <input
            type="text"
            value={orderDetails.billingAddress?.zipCode || ""}
            onChange={(e) => handleBillingAddressChange("zipCode", e.target.value)}
            placeholder="Enter ZIP code"
            className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-500 focus:bg-white transition-all duration-200 outline-none text-black ${
              formErrors.billingZip ? "border-red-300 bg-red-50" : "border-gray-200"
            }`}
          />
          {formErrors.billingZip && (
            <p className="text-red-500 text-sm mt-2">{formErrors.billingZip}</p>
          )}
        </div>

        {/* Country */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Country
          </label>
          <input
            type="text"
            value={orderDetails.billingAddress?.country || "USA"}
            disabled
            className="w-full px-4 py-4 bg-gray-100 border-2 rounded-2xl text-gray-500 cursor-not-allowed"
          />
        </div>
      </div>
    </div>
  );
};

export default BillingAddress;
