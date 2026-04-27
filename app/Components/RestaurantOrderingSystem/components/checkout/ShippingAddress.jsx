import React from 'react';
import { Truck, User, Phone, Mail, MapPin, CheckCircle } from 'lucide-react';

const ShippingAddress = ({ 
  orderSource, 
  sameAsBilling, 
  setSameAsBilling, 
  orderDetails, 
  updateOrderDetails, 
  handleShippingAddressChange, 
  formErrors 
}) => {
  if (orderSource !== 'catering') return null;

  const handleSameAsBillingChange = (checked) => {
    setSameAsBilling(checked);
    if (checked) {
      // Copy billing address to shipping address
      updateOrderDetails({
        shippingAddress: { ...orderDetails.billingAddress }
      });
    }
  };

  return (
    <>
      {/* Same as Billing Checkbox */}
      <div className="mb-6">
        <label className="flex items-start space-x-3 cursor-pointer">
          <input
            type="checkbox"
            checked={sameAsBilling}
            onChange={(e) => handleSameAsBillingChange(e.target.checked)}
            className="w-5 h-5 text-green-500 border-gray-300 rounded focus:ring-green-500"
          />
          <span className="text-lg font-medium text-gray-700">
            Same as billing address
          </span>
        </label>
      </div>

      {/* Shipping Address Fields - Only show when not same as billing */}
      {!sameAsBilling && (
        <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-8">
          <div className="flex flex-col md:flex-row justify-start items-start gap-4 mb-6">
            <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-2xl mr-4">
              <Truck className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Shipping Address</h3>
              <p className="text-gray-500">Enter your shipping information</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Personal Information Fields for Shipping */}
              <div>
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
                    value={orderDetails.shippingName || ""}
                    onChange={(e) => updateOrderDetails({ shippingName: e.target.value })}
                    placeholder="Enter recipient full name"
                    className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                      formErrors.shippingName ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                  />
                  {formErrors.shippingName && (
                    <p className="text-red-500 text-sm mt-2">{formErrors.shippingName}</p>
                  )}
                </div>
              </div>

              <div>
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
                    value={orderDetails.shippingPhone || ""}
                    onChange={(e) => updateOrderDetails({ shippingPhone: e.target.value })}
                    placeholder="Enter recipient phone number"
                    className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                      formErrors.shippingPhone ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                  />
                  {formErrors.shippingPhone && (
                    <p className="text-red-500 text-sm mt-2">{formErrors.shippingPhone}</p>
                  )}
                </div>
              </div>

              <div>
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
                    value={orderDetails.shippingEmail || ""}
                    onChange={(e) => updateOrderDetails({ shippingEmail: e.target.value })}
                    placeholder="Enter recipient email address"
                    className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                      formErrors.shippingEmail ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                  />
                  {formErrors.shippingEmail && (
                    <p className="text-red-500 text-sm mt-2">{formErrors.shippingEmail}</p>
                  )}
                </div>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Street Address *
                </label>
                <div className="relative group">
                  <span className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                    <MapPin
                      className="text-gray-400 group-focus-within:text-green-500 transition-colors"
                      size={20}
                    />
                  </span>
                  <input
                    type="text"
                    value={orderDetails.shippingAddress?.street || ""}
                    onChange={(e) => handleShippingAddressChange("street", e.target.value)}
                    placeholder="Enter shipping street address"
                    className={`w-full pl-12 pr-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                      formErrors.shippingStreet ? "border-red-300 bg-red-50" : "border-gray-200"
                    }`}
                  />
                  {formErrors.shippingStreet && (
                    <p className="text-red-500 text-sm mt-2">{formErrors.shippingStreet}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  City *
                </label>
                <input
                  type="text"
                  value={orderDetails.shippingAddress?.city || ""}
                  onChange={(e) => handleShippingAddressChange("city", e.target.value)}
                  placeholder="Enter city"
                  className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                    formErrors.shippingCity ? "border-red-300 bg-red-50" : "border-gray-200"
                  }`}
                />
                {formErrors.shippingCity && (
                  <p className="text-red-500 text-sm mt-2">{formErrors.shippingCity}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  State *
                </label>
                <select
                  value={orderDetails.shippingAddress?.state || ""}
                  onChange={(e) => handleShippingAddressChange("state", e.target.value)}
                  className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                    formErrors.shippingState ? "border-red-300 bg-red-50" : "border-gray-200"
                  }`}
                >
                  <option value="">Select State</option>
                  <option value="CA">California</option>
                  <option value="NY">New York</option>
                  <option value="TX">Texas</option>
                  <option value="FL">Florida</option>
                  {/* Add more states as needed */}
                </select>
                {formErrors.shippingState && (
                  <p className="text-red-500 text-sm mt-2">{formErrors.shippingState}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  ZIP Code *
                </label>
                <input
                  type="text"
                  value={orderDetails.shippingAddress?.zipCode || ""}
                  onChange={(e) => handleShippingAddressChange("zipCode", e.target.value)}
                  placeholder="Enter ZIP code"
                  className={`w-full px-4 py-4 bg-gray-50 border-2 rounded-2xl focus:ring-4 focus:ring-green-100 focus:border-green-500 focus:bg-white transition-all duration-200 outline-none text-black ${
                    formErrors.shippingZip ? "border-red-300 bg-red-50" : "border-gray-200"
                  }`}
                />
                {formErrors.shippingZip && (
                  <p className="text-red-500 text-sm mt-2">{formErrors.shippingZip}</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Country
                </label>
                <input
                  type="text"
                  value={orderDetails.shippingAddress?.country || "USA"}
                  disabled
                  className="w-full px-4 py-4 bg-gray-100 border-2 rounded-2xl text-gray-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {sameAsBilling && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4">
          <div className="flex flex-col md:flex-row justify-start items-start gap-4 space-x-3">
            <div className="bg-green-500 rounded-full p-2">
              <CheckCircle className="text-white" size={20} />
            </div>
            <div>
              <p className="text-green-800 font-medium">
                Using billing address for shipping
              </p>
              <p className="text-green-600 text-sm">
                {orderDetails.billingAddress?.street &&
                  orderDetails.billingAddress?.city &&
                  orderDetails.billingAddress?.state &&
                  orderDetails.billingAddress?.zipCode
                  ? `${orderDetails.billingAddress.street}, ${orderDetails.billingAddress.city}, ${orderDetails.billingAddress.state} ${orderDetails.billingAddress.zipCode}`
                  : "Complete billing address to see shipping details"}
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ShippingAddress;
