import React from 'react';
import { Plus, Minus, Trash2 } from 'lucide-react';

const CartItems = ({ 
  cart, 
  handleQuantityIncrease, 
  handleQuantityDecrease, 
  handleRemoveItem 
}) => {
  return (
    <div className="space-y-4">
      {cart.map((item) => (
        <div
          key={item.id}
          className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow duration-200"
        >
          {/* Product Image */}
          <div className="w-full sm:w-20 h-20 bg-gray-200 rounded-xl overflow-hidden flex-shrink-0">
            <img
              src={item.image || "/images/placeholder-food.jpg"}
              alt={item.name}
              className="object-cover w-full h-full"
            />
          </div>

          {/* Product Info */}
          <div className="flex-1 min-w-0 w-full">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h5 className="font-semibold text-gray-900 text-lg truncate">
                  {item.name}
                </h5>
                <p className="text-xs text-gray-500 mt-1">
                  ${item.price.toFixed(2)} each
                </p>
              </div>

              {/* Delete Button */}
              <button
                onClick={() => handleRemoveItem(item.id)}
                disabled={cart.length <= 1}
                className={`p-2 rounded-lg transition-colors ${
                  cart.length <= 1
                    ? 'text-gray-300 cursor-not-allowed'
                    : 'text-red-500 hover:text-red-700 hover:bg-red-50'
                }`}
                title={cart.length <= 1 ? "Cannot remove the last item" : "Remove item"}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            {/* Quantity Controls */}
            <div className="flex items-center gap-3 mt-3">
              <span className="text-gray-600 text-sm">Qty:</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleQuantityDecrease(item.id)}
                  disabled={item.quantity <= 1}
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    item.quantity <= 1
                      ? 'bg-gray-100 text-gray-300 cursor-not-allowed'
                      : 'bg-orange-100 text-orange-600 hover:bg-orange-200'
                  }`}
                >
                  <Minus className="w-4 h-4" />
                </button>

                <span className="font-medium text-gray-800 min-w-[2rem] text-center">
                  {item.quantity}
                </span>

                <button
                  onClick={() => handleQuantityIncrease(item.id)}
                  className="w-8 h-8 rounded-full bg-orange-100 text-orange-600 hover:bg-orange-200 flex items-center justify-center transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Price */}
          <div className="text-left sm:text-right min-w-[80px] w-full sm:w-auto">
            <p className="text-lg sm:text-xl font-bold text-orange-600">
              ${(item.price * item.quantity).toFixed(2)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default CartItems;
