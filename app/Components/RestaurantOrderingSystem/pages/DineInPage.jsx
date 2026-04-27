"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShoppingCart, ShoppingBasket } from "lucide-react";
import { useRestaurantStore } from "../store/restaurantStore";

// Import components
import CategoryFilter from "../components/CategoryFilter";
import MenuGrid from "../components/MenuGrid";
import CartSidebar from "../components/CartSidebar";
import OnboardingModal from "../components/OnboardingModal";

// Import utilities
import { useRef } from "react";

const DineInPage = () => {
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);

  const {
    cart,
    sidebarOpen,
    setSidebarOpen,
    updateQuantity,
    addToCart,
    searchTerm,
    setSearchTerm,
    visibleItems,
    categoryNavOpen,
    setCategoryNavOpen,
    activeCategory,
    setActiveCategory,
    scrollToCategory,
    getTotalItems,
    getTotalPrice,
    setOrderSource,
    clearCart,
    // Dynamic menu data from API
    menuData,
    categoryDisplayNames,
    isMenuLoading,
    menuError,
    loadMenuData,
    validateCart,
  } = useRestaurantStore();

  const categoryRefs = useRef({});

  // Handle scroll behavior to detect when CategoryFilter is fixed
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Track source of add-to-cart actions from this page
  useEffect(() => {
    // Clear cart if navigating from a different section (like Menu)
    const currentSource = useRestaurantStore.getState().orderSource;
    if (currentSource && currentSource !== "dine-in") {
      clearCart();
    }
    setOrderSource("dine-in");
  }, [setOrderSource, clearCart]);

  // Show onboarding for new users
  useEffect(() => {
    if (typeof window !== "undefined") {
      const hasSeenOnboarding = localStorage.getItem("dineInOnboardingSeen");
      if (!hasSeenOnboarding) {
        setShowOnboarding(true);
      }
    }
  }, []);

  // Load menu data on component mount
  useEffect(() => {
    loadMenuData();
  }, [loadMenuData]);

  // Validate cart when menu data changes
  useEffect(() => {
    if (menuData && Object.keys(menuData).length > 0) {
      validateCart(menuData);
    }
  }, [menuData, validateCart]);

  const handleBackToLanding = () => {
    router.push("/");
  };

  const handleOnboardingComplete = () => {
    if (typeof window !== "undefined") {
      localStorage.setItem("dineInOnboardingSeen", "true");
    }
    setShowOnboarding(false);
  };

  // Loading state
  if (isMenuLoading) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <CategoryFilter />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading menu...</p>
          </div>
        </div>
      </div>
    );
  }

  // Error state or no menu data available
  if ((menuError && Object.keys(menuData).length === 0) || Object.keys(menuData).length === 0) {
    return (
      <div className="bg-gray-50 min-h-screen">
        <CategoryFilter />
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center max-w-md mx-auto px-4">
            <div className="text-red-500 text-6xl mb-4">🍽️</div>
            <h3 className="text-2xl font-semibold text-gray-800 mb-3">Menu Unavailable</h3>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {menuError || "No menu data available. Please ensure the API is running and try again."}
            </p>
            <button
              onClick={loadMenuData}
              className="bg-orange-500 cursor-pointer text-white px-8 py-3 rounded-lg hover:bg-orange-600 transition-colors font-medium shadow-lg hover:shadow-xl"
            >
              Retry Loading Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-50 min-h-screen">
      <CategoryFilter />
      <CartSidebar />

      <div
        className={`min-h-screen container mx-auto flex ${isScrolled ? "pt-40" : "pt-4"
          } ${sidebarOpen ? "lg:pr-96" : ""} relative z-10`}
      >
        <div className="flex-1 transition-all duration-300 ease-in-out pb-24 lg:pb-4 bg-gray-50">
          <MenuGrid
            menuData={menuData}
            categoryDisplayNames={categoryDisplayNames}
            searchTerm={searchTerm}
            visibleItems={visibleItems}
            sidebarOpen={sidebarOpen}
            addToCart={addToCart}
            categoryRefs={categoryRefs}
            cardType="horizontal"
          />
        </div>

        {/* Desktop Floating Cart Button (Menu style) */}
        {!sidebarOpen && getTotalItems(cart || []) > 0 && (
          <div
            onClick={() => setSidebarOpen(true)}
            className="hidden lg:block fixed top-[45%] right-0 transform -translate-y-1/2 bg-orange-500 text-white pb-1 rounded-l-xl shadow-xl border border-r-0 cursor-pointer backdrop-blur-2xl border-gray-200 hover:bg-orange-600 transition-all duration-300 z-40 hover:scale-105"
          >
            <div className="flex flex-col items-center">
              <div className="rounded-xl px-2 py-1 w-full relative flex flex-col items-center">
                <ShoppingBasket size={24} className="text-white" />
                <div className="text-white font-bold text-lg">
                  {getTotalItems(cart || [])} items
                </div>
              </div>
              <div className="text-black bg-white px-2 py-1 rounded-xl font-bold text-sm">
                ${getTotalPrice(cart || []).toFixed(2)}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Floating Cart Button (Menu style on left) */}
        {!sidebarOpen && getTotalItems(cart || []) > 0 && (
          <div
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden fixed top-[45%] left-0 transform -translate-y-1/2 bg-orange-500 text-white pb-1 rounded-r-xl shadow-xl border border-l-0 cursor-pointer backdrop-blur-2xl border-gray-200 hover:bg-orange-600 transition-all duration-300 z-40 hover:scale-105"
          >
            <div className="flex flex-col items-center">
              <div className="rounded-xl px-2 py-1 w-full relative flex flex-col items-center">
                <ShoppingBasket size={24} className="text-white" />
                <div className="text-white font-bold text-lg">
                  {getTotalItems(cart || [])} items
                </div>
              </div>
              <div className="text-black bg-white px-2 py-1 rounded-xl font-bold text-sm">
                ${getTotalPrice(cart || []).toFixed(2)}
              </div>
            </div>
          </div>
        )}

        {getTotalItems(cart || []) > 0 && (
          <div className="lg:hidden fixed bottom-0 left-0  border-gray-200 right-0 bg-white border-t shadow-lg p-3 sm:p-4 z-30">
            <button
              onClick={() => setSidebarOpen(true)}
              className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl sm:rounded-2xl font-semibold flex items-center justify-between text-sm sm:text-base cursor-pointer"
            >
              <span>View Order ({getTotalItems(cart || [])} items)</span>
              <span>${getTotalPrice(cart || []).toFixed(2)}</span>
            </button>
          </div>
        )}
      </div>

      {/* Onboarding Modal */}
      {showOnboarding && (
        <OnboardingModal onComplete={handleOnboardingComplete} />
      )}
    </div>
  );
};

export default DineInPage;

