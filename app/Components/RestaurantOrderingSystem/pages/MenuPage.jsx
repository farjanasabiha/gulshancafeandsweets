"use client";
import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, ShoppingCart, ArrowLeft, ShoppingBasket } from "lucide-react";
import { useRestaurantStore } from "../store/restaurantStore";

// Import components
import CategoryNav from "../components/CategoryNav";
import CategoryFilter from "../components/CategoryFilter";
import MenuGrid from "../components/MenuGrid";
import CartSidebar from "../components/CartSidebar";
import MenuHero from "../components/MenuHero";
import FeaturedSection from "../components/FeaturedSection";
import CustomOrderModal from "../components/CustomOrderModal";

// Import utilities
import { useRef } from "react";

const MenuPage = () => {

  const router = useRouter();
  const searchParams = useSearchParams();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isCustomOrderOpen, setIsCustomOrderOpen] = useState(false);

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
    // Menu data from store
    menuData,
    categoryDisplayNames,
    isMenuLoading,
    menuError,
    isUsingFallbackData,
    loadMenuData,
    validateCart,
  } = useRestaurantStore();

  const categoryRefs = useRef({});

  // Identify order source as menu page
  useEffect(() => {
    // Clear cart if navigating from a different section (like Dine-in)
    const currentSource = useRestaurantStore.getState().orderSource;
    if (currentSource && currentSource !== "menu") {
      clearCart();
    }
    setOrderSource("menu");
  }, [setOrderSource, clearCart]);

  // Load menu data on component mount
  useEffect(() => {
    loadMenuData();
  }, [loadMenuData]);

  // Apply category filter from query parameter once data is loaded
  useEffect(() => {
    const categoryFromQuery = searchParams?.get("category");
    if (
      categoryFromQuery &&
      !isMenuLoading &&
      menuData &&
      Object.keys(menuData).length > 0
    ) {
      setActiveCategory(categoryFromQuery);
      scrollToCategory(categoryFromQuery, categoryRefs);
    }
  }, [searchParams, isMenuLoading, menuData, setActiveCategory, scrollToCategory]);

  // Validate cart when menu data changes
  useEffect(() => {
    if (menuData && Object.keys(menuData).length > 0) {
      validateCart(menuData);
    }
  }, [menuData, validateCart]);

  // Handle scroll behavior to detect when CategoryFilter is fixed
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleBackToLanding = () => {
    router.push("/");
  };

  // Loading state
  if (isMenuLoading) {
    return (
      <div className="bg-white min-h-screen">
        <MenuHero
          title="Menu 01"
          subtitle="gulshanCafeAndSweets"
          showDeliveryIllustration={true}
        />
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
      <div className="bg-white min-h-screen">
        <MenuHero
          title="Menu 01"
          subtitle="gulshanCafeAndSweets"
          showDeliveryIllustration={true}
        />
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
    <div className="bg-white min-h-screen">
      {/* Menu Hero Section */}
      <MenuHero
        title="Menu"
        subtitle="Gulshan Cafe and Sweets"
        showDeliveryIllustration={true}
      />
      <CategoryFilter showTableInfo={false} />
      <CartSidebar />

      <div
        className={`min-h-screen container z-10 mx-auto flex ${isScrolled ? "pt-40" : "pt-4 lg:pt-4"
          }`}
      >
        <div className="flex-1 transition-all duration-300 ease-in-out pb-24 lg:pb-4">


          <MenuGrid
            menuData={menuData}
            categoryDisplayNames={categoryDisplayNames}
            searchTerm={searchTerm}
            visibleItems={visibleItems}
            sidebarOpen={sidebarOpen}
            addToCart={addToCart}
            categoryRefs={categoryRefs}
          />

          {/* Featured Section */}
          <FeaturedSection />
        </div>

        {/* Desktop Floating Cart Button */}

        {!sidebarOpen && getTotalItems(cart || []) > 0 && (
          <div
            onClick={() => setSidebarOpen(true)}
            className="hidden lg:block  fixed top-[45%]  right-0 transform -translate-y-1/2  bg-orange-500 text-white  pb-1 rounded-l-xl  shadow-xl border border-r-0 cursor-pointer backdrop-blur-2xl  border-gray-200 hover:bg-orange-600 transition-all duration-300 z-40 hover:scale-105"
          >
            <div className="flex flex-col items-center ">
              {/* Shopping Cart Icon */}

              <div className="   rounded-xl px-2 py-1 w-full relative flex flex-col items-center ">
                {/* Red Blink Dot */}
                <ShoppingBasket size={24} className="text-white" />
                {/* Items Count */}
                <div className="text-white font-bold text-lg">
                  {getTotalItems(cart || [])} items
                </div>
              </div>

              {/* Total Price */}
              <div className="text-black bg-white px-2 py-1 rounded-xl  font-bold text-sm">
                ${getTotalPrice(cart || []).toFixed(2)}
              </div>
            </div>
          </div>
        )}

        {/* Mobile Floating Cart Button */}
        {!sidebarOpen && getTotalItems(cart || []) > 0 && (
          <div
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden fixed top-[45%] left-0 transform -translate-y-1/2  bg-orange-500 text-white  pb-1 rounded-r-xl  shadow-xl border border-l-0 cursor-pointer backdrop-blur-2xl  border-gray-200 hover:bg-orange-600 transition-all duration-300 z-40 hover:scale-105"
          >
            <div className="flex flex-col items-center ">
              {/* Shopping Cart Icon */}

              <div className="   rounded-xl px-2 py-1 w-full relative flex flex-col items-center ">
                {/* Red Blink Dot */}
                <ShoppingBasket size={24} className="text-white" />
                {/* Items Count */}
                <div className="text-white font-bold text-lg">
                  {getTotalItems(cart || [])} items
                </div>
              </div>

              {/* Total Price */}
              <div className="text-black bg-white px-2 py-1 rounded-xl  font-bold text-sm">
                ${getTotalPrice(cart || []).toFixed(2)}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MenuPage;
