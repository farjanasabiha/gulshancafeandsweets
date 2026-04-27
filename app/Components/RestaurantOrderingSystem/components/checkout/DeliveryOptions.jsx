import React from 'react';
import { Clock, Truck, MapPin } from 'lucide-react';

const DeliveryOptions = ({ 
  orderType, 
  setOrderType, 
  pickupDate, 
  setPickupDate, 
  pickupTime, 
  setPickupTime, 
  deliveryDate, 
  setDeliveryDate, 
  deliveryTime, 
  setDeliveryTime, 
  formErrors 
}) => {
  return (
    <div className="">
      <h3 className="text-2xl font-bold text-gray-800 mb-6">
        Shipping Information
      </h3>

      <div className="flex flex-wrap gap-4 sm:space-x-4 sm:flex-nowrap">
        {/* Delivery Option */}
        <div
          className={`flex-1 min-w-[250px] px-5 py-4 rounded-md border cursor-pointer transition-all duration-200 ${
            orderType === "delivery"
              ? "border-red-500 bg-red-50"
              : "border-gray-200 bg-gray-50"
          }`}
          onClick={() => setOrderType("delivery")}
        >
          <div className="flex items-center space-x-3">
            <label className="inline-flex items-center gap-4 cursor-pointer">
              <input
                type="radio"
                name="orderType"
                value="delivery"
                checked={orderType === "delivery"}
                onChange={() => setOrderType("delivery")}
                className="w-5 h-5 text-red-500 border-gray-300 focus:ring-red-500"
              />
              <div className="flex items-center space-x-3">
                <div className="bg-red-500 p-3 rounded-full">
                  <Truck className="text-white" size={20} />
                </div>
                <div>
                  <span className="text-lg font-semibold text-gray-800">
                    Delivery
                  </span>
                  <p className="text-sm text-gray-600">Get it delivered to you</p>
                </div>
              </div>
            </label>
          </div>

          {orderType === "delivery" && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-red-500 mb-2">
                  Delivery date *
                </label>
                <input
                  type="date"
                  value={deliveryDate || ""}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className={`px-3 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm text-black ${
                    formErrors.deliveryDate
                      ? "border-red-500 bg-red-50"
                      : "border-red-300"
                  }`}
                  required
                />
                {formErrors.deliveryDate && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.deliveryDate}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-red-500 mb-2">
                  Delivery time *
                </label>
                <input
                  type="time"
                  value={deliveryTime || ""}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className={`px-3 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm text-black ${
                    formErrors.deliveryTime
                      ? "border-red-500 bg-red-50"
                      : "border-red-300"
                  }`}
                  required
                />
                {formErrors.deliveryTime && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.deliveryTime}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Pickup Option */}
        <div
          className={`flex-1 min-w-[250px] px-5 py-4 rounded-md border cursor-pointer transition-all duration-200 ${
            orderType === "pickup"
              ? "border-red-500 bg-red-50"
              : "border-gray-200 bg-gray-50"
          }`}
          onClick={() => setOrderType("pickup")}
        >
          <div className="flex items-center space-x-3">
            <label className="inline-flex items-center gap-4 cursor-pointer">
              <input
                type="radio"
                name="orderType"
                value="pickup"
                checked={orderType === "pickup"}
                onChange={() => setOrderType("pickup")}
                className="w-5 h-5 text-red-500 border-gray-300 focus:ring-red-500"
              />
              <div className="flex items-center space-x-3">
                <div className="bg-red-500 p-3 rounded-full">
                  <Clock className="text-white" size={20} />
                </div>
                <div>
                  <span className="text-lg font-semibold text-gray-800">
                    Pickup
                  </span>
                  <p className="text-sm text-gray-600">Pick up from store</p>
                </div>
              </div>
            </label>
          </div>

          {orderType === "pickup" && (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-red-500 mb-2">
                  Pickup date *
                </label>
                <input
                  type="date"
                  value={pickupDate || ""}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className={`px-3 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm text-black ${
                    formErrors.pickupDate
                      ? "border-red-500 bg-red-50"
                      : "border-red-300"
                  }`}
                  required
                />
                {formErrors.pickupDate && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.pickupDate}
                  </p>
                )}
              </div>

              <div>
                <label className="text-sm font-medium text-red-500 mb-2">
                  Pickup time *
                </label>
                <input
                  type="time"
                  value={pickupTime || ""}
                  onChange={(e) => setPickupTime(e.target.value)}
                  className={`px-3 py-3 border rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none text-sm text-black ${
                    formErrors.pickupTime
                      ? "border-red-500 bg-red-50"
                      : "border-red-300"
                  }`}
                  required
                />
                {formErrors.pickupTime && (
                  <p className="text-red-500 text-xs mt-1">
                    {formErrors.pickupTime}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Store Information for Pickup */}
      {orderType === "pickup" && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-2xl p-5">
          <div className="flex items-start space-x-4">
            <div className="bg-blue-500 p-3 rounded-full">
              <MapPin className="text-white" size={20} />
            </div>
            <div>
              <h4 className="font-semibold text-blue-800 text-lg">
                Pickup Location
              </h4>
              <p>Gulshan Cafe and Sweets</p>
              <p>House 12, Road 34, Gulshan 1, Dhaka</p>
              <p>Phone: +880 123 456 88</p>
              <p className="text-gray-500">Hours: Mon - Sun 8:00 AM - 12:00 AM</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryOptions;
