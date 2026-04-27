"use client";
import React, { useState, useMemo } from "react";
import { FaShoppingCart, FaCheck } from "react-icons/fa";
import Image from "next/image";
import { useRestaurantStore } from "../store/restaurantStore";

/**
 * FeaturedSection Component
 *
 * Displays Breakfast and Lunch items dynamically from the backend API.
 * 100% DYNAMIC - NO STATIC DATA
 *
 * Data Flow: Backend API → MenuService → Zustand Store → This Component
 */
const FeaturedSection = () => {
  const { menuData, addToCart } = useRestaurantStore();

  // Get breakfast items from API (100% DYNAMIC - NO STATIC DATA)
  const breakfastItems = useMemo(() => {
    if (!menuData || !menuData.Breakfast) return [];
    return menuData.Breakfast.filter((item) => item.isAvailable);
  }, [menuData]);

  // Get lunch items from API (100% DYNAMIC - NO STATIC DATA)
  const lunchItems = useMemo(() => {
    if (!menuData || !menuData.Lunch) return [];
    return menuData.Lunch.filter((item) => item.isAvailable);
  }, [menuData]);

  // If no items exist in database, don't render the sections
  if (breakfastItems.length === 0 && lunchItems.length === 0) {
    return null;
  }

  // Item Card Component
  const ItemCard = ({ item, category }) => {
    const [isAdded, setIsAdded] = useState(false);

    const handleAddToCart = () => {
      addToCart(item, category);
      setIsAdded(true);
      setTimeout(() => setIsAdded(false), 2000);
    };

    return (
      <div className="bg-white border flex-col md:flex-row gap-3 transition-all duration-200 hover:outline hover:outline-red-500 border-gray-300 p-4 flex items-center rounded-lg shadow-sm overflow-hidden">
        {/* Image */}
        <div className="h-28 w-28 overflow-hidden flex-shrink-0">
          <Image
            width={112}
            height={112}
            src={item.image || "/images/placeholder-food.jpg"}
            alt={item.name}
            className="w-full h-full rounded-xl object-cover"
          />
        </div>

        {/* Content */}
        <div className="px-5 text-center md:text-left flex-1">
          {/* Name */}
          <h3 className="text-xl font-bold text-black mb-2">{item.name}</h3>

          {/* Description (if available) */}
          {item.description && (
            <p className="text-sm text-gray-600 mb-2 line-clamp-2">
              {item.description}
            </p>
          )}

          {/* Price */}
          <div className="flex items-center justify-center md:justify-start space-x-2 mb-4">
            <span className="text-xl font-bold text-black">
              ${typeof item.price === "number" ? item.price.toFixed(2) : item.price}
            </span>
          </div>

          {/* Order Button */}
          <div className="flex items-center justify-center md:justify-start">
            <button
              onClick={handleAddToCart}
              disabled={!item.isAvailable}
              className={`cursor-pointer flex items-center justify-center space-x-2 px-5 py-1.5 rounded-full transition-all duration-300 font-semibold ${
                isAdded
                  ? "bg-green-500 border border-green-500 text-white"
                  : "bg-white border border-red-500 text-red-500 hover:bg-red-500 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
              }`}
            >
              {isAdded ? (
                <>
                  <FaCheck className="w-4 h-4" />
                  <span className="text-sm">Added!</span>
                </>
              ) : (
                <>
                  <FaShoppingCart className="w-4 h-4" />
                  <span className="text-sm">Add To Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white py-16">
      <div className="container mx-auto px-4">
        {/* Breakfast Section - Only shows if items exist in database */}
        {breakfastItems.length > 0 && (
          <div className="mb-16">
            <h2 className="text-black font-bold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-5 lg:mb-10 text-center mx-auto">
              Breakfast
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {breakfastItems.map((item) => (
                <ItemCard key={item.id} item={item} category="Breakfast" />
              ))}
            </div>
          </div>
        )}

        {/* Lunch Section - Only shows if items exist in database */}
        {lunchItems.length > 0 && (
          <div>
            <h2 className="text-black font-bold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-5 lg:mb-10 text-center mx-auto">
              Lunch
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {lunchItems.map((item) => (
                <ItemCard key={item.id} item={item} category="Lunch" />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FeaturedSection;
