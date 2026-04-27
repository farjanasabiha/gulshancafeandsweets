import React, { useState, useEffect } from "react";
import { getFilteredItems } from "../utils/helpers";
import { useRestaurantStore } from "../store/restaurantStore";
import FoodItemCard from "./FoodItemCard";
import DineInFoodItemCard from "./DineInFoodItemCard";

const MenuGrid = ({
  menuData,
  categoryDisplayNames,
  searchTerm,
  visibleItems,
  sidebarOpen,
  addToCart,
  categoryRefs,
  cardType = "vertical", // 'vertical' for MenuPage, 'horizontal' for DineInPage
}) => {
  const { activeCategory } = useRestaurantStore();
  const [itemsToShow, setItemsToShow] = useState(8);

  // Reset items to show when category changes
  useEffect(() => {
    setItemsToShow(8);
  }, [activeCategory]);

  // Get categories to display based on active filter
  const getCategoriesToShow = () => {
    if (activeCategory === "all") {
      return Object.keys(menuData || {});
    }
    return [activeCategory];
  };

  const categoriesToShow = getCategoriesToShow();

  const handleShowMore = () => {
    setItemsToShow((prev) => prev + 8);
  };

  // Debug logging to help identify data issues
  useEffect(() => {
    if (menuData && Object.keys(menuData).length > 0) {
      console.log('MenuGrid - Current menu data:', menuData);
      console.log('MenuGrid - Category display names:', categoryDisplayNames);

      // Log all items to help identify the mysterious "Nobis aliqua Id id" item
      Object.keys(menuData).forEach(category => {
        console.log(`MenuGrid - ${category} items:`, menuData[category]);
        menuData[category].forEach(item => {
          if (item.name && (item.name.includes('Nobis') || item.price === 39.00)) {
            console.warn('MenuGrid - Found suspicious item:', item);
          }
        });
      });
    }
  }, [menuData, categoryDisplayNames]);

  // Show message if no menu data is available
  if (!menuData || Object.keys(menuData).length === 0) {
    return (
      <div className="p-2 sm:p-4 lg:p-6 relative z-30">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-gray-600 mb-4">No menu items available</p>
            <p className="text-sm text-gray-500">Please check if the menu data is loaded correctly</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-2 sm:p-4 lg:p-6 relative z-30">
      {activeCategory === "all" ? (
        // Show all items in one section when "all" is selected
        (() => {
          const allItems = getFilteredItems("all", menuData, searchTerm, 1000);
          const displayedItems = allItems.slice(0, itemsToShow);
          const hasMoreItems = allItems.length > itemsToShow;

          if (displayedItems.length === 0) return null;

          return (
            <div className="mb-6 sm:mb-8 lg:mb-12">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-800 mb-2 py-6 sm:py-8 lg:py-10 first:mt-0 flex items-center justify-center text-center px-4">
                All Menu Items
              </h2>

              {/* Grid with responsive columns */}
              <div
                className={`grid gap-4 sm:gap-6 lg:gap-8 ${cardType === "horizontal"
                  ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                  }`}
              >
                {displayedItems.map((item) => {
                  // Get the item's category for proper display
                  const itemCategory = Object.keys(menuData).find(cat =>
                    menuData[cat].some(menuItem => menuItem.id === item.id)
                  ) || 'unknown';

                  return cardType === "horizontal" ? (
                    <DineInFoodItemCard
                      key={item.id}
                      item={item}
                      category={itemCategory}
                      categoryDisplayNames={categoryDisplayNames}
                      onAddToCart={addToCart}
                      promotionalBanner="$5.00 OFF UPTO $50.00"
                      showPromotionalBanner={true}
                      rating={4.8}
                      showRating={true}
                      buttonText="Order Now"
                    />
                  ) : (
                    <FoodItemCard
                      key={item.id}
                      item={item}
                      category={itemCategory}
                      categoryDisplayNames={categoryDisplayNames}
                      onAddToCart={addToCart}
                      promotionalBanner="$5.00 OFF UPTO $50.00"
                      showPromotionalBanner={true}
                      rating={4.8}
                      showRating={true}
                      buttonText="Add To Cart"
                      imageHeight="h-48"
                    />
                  );
                })}
              </div>

              {/* Show More Button */}
              {hasMoreItems && (
                <div className="flex justify-center mt-6 sm:mt-8 lg:mt-12">
                  <button
                    onClick={handleShowMore}
                    className="px-6 sm:px-8 py-3 sm:py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-full font-medium transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl"
                  >
                    Show More Items
                  </button>
                </div>
              )}
            </div>
          );
        })()
      ) : (
        // Show items by category when specific category is selected
        categoriesToShow.map((category) => {
          const allItems = getFilteredItems(category, menuData, searchTerm, 1000);
          const displayedItems = allItems.slice(0, itemsToShow);
          const hasMoreItems = allItems.length > itemsToShow;

          if (displayedItems.length === 0) return null;

          return (
            <div
              key={category}
              ref={(el) => (categoryRefs.current[category] = el)}
              className="mb-6 sm:mb-8 lg:mb-12"
            >
              <h2 className="text-black font-bold leading-tight text-4xl md:text-5xl uppercase font-barlow mb:5 lg:mb-10 text-center mx-auto">
                {categoryDisplayNames?.[category] || category}
              </h2>

              {/* Grid with responsive columns */}
              <div
                className={`grid gap-4 sm:gap-6 lg:gap-8 ${cardType === "horizontal"
                  ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3"
                  : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
                  }`}
              >
                {displayedItems.map((item) =>
                  cardType === "horizontal" ? (
                    <DineInFoodItemCard
                      key={item.id}
                      item={item}
                      category={category}
                      categoryDisplayNames={categoryDisplayNames}
                      onAddToCart={addToCart}
                      promotionalBanner="$5.00 OFF UPTO $50.00"
                      showPromotionalBanner={true}
                      rating={4.8}
                      showRating={true}
                      buttonText="Order Now"
                    />
                  ) : (
                    <FoodItemCard
                      key={item.id}
                      item={item}
                      category={category}
                      categoryDisplayNames={categoryDisplayNames}
                      onAddToCart={addToCart}
                      promotionalBanner="$5.00 OFF UPTO $50.00"
                      showPromotionalBanner={true}
                      rating={4.8}
                      showRating={true}
                      buttonText="Add To Cart"
                      imageHeight="h-48"
                    />
                  )
                )}
              </div>

              {/* Show More Button */}
              {hasMoreItems && (
                <div className="flex justify-center mt-6 sm:mt-8">
                  <button
                    onClick={handleShowMore}
                    className="px-6 py-2 sm:px-8 sm:py-3 border-2 border-red-500 text-red-500 cursor-pointer rounded-full font-semibold hover:bg-red-500 hover:text-white transition-all duration-300 text-sm sm:text-base"
                  >
                    Show More
                  </button>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );
};

export default MenuGrid;
