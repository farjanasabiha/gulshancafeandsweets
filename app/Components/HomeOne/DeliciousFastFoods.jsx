"use client";
import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRestaurantStore } from "../RestaurantOrderingSystem/store/restaurantStore";
const DeliciousFastFoods = () => {
  const { menuData, isMenuLoading, loadMenuData } = useRestaurantStore();

  useEffect(() => {
    if (!menuData || Object.keys(menuData).length === 0) {
      loadMenuData();
    }
  }, [menuData, loadMenuData]);

  const popularItems = useMemo(() => {
    if (!menuData || Object.keys(menuData).length === 0) return [];
    const meatItems = menuData.Meat || [];
    const allItems =
      meatItems.length > 0
        ? meatItems
        : Object.values(menuData).flat();
    return allItems
      .filter((item) => item && item.isAvailable !== false)
      .slice(0, 4);
  }, [menuData]);

  return (
    <section className="py-20 bg-[#f7f2e2]">
      <div className="max-w-[1500px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <div className="text-center mb-16">
          <p className="text-[#ff9924] tracking-widest uppercase font-normal font-bangers text-xl mb-3">
            OUR popular dishes
          </p>

          <h2 className="text-black font-extrabold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-8">
            OUR most <span className="text-red-600">popular dishes</span>
          </h2>

          <Image
            src="/title-shape.png"
            alt="title shape"
            width={290} // natural width
            height={24} // natural height
            className="object-contain text-center mx-auto"
          />
        </div>
        {/* Food Items Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {(isMenuLoading ? [] : popularItems).map((item) => (
            <div
              key={item.id}
              className=" group hover:cursor-pointer transition-all duration-500 hover:duration-500 transform"
            >
              {/* Food Image */}
              <div className=" relative mb-6">
                <div className="aspect-square bg-white rounded-2xl p-2 sm:p-3 group-hover:bg-[#3f9065] transition-colors duration-500 flex items-center justify-center shadow-sm">
                  <div className="mx-auto relative w-full h-full rounded-xl overflow-hidden bg-white shadow-sm group-hover:scale-105 transition-transform duration-500">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 85vw, (max-width: 1024px) 45vw, 25vw"
                      className="object-cover"
                    />
                  </div>
                </div>

                {/* Price Tag */}
                <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
                  <span className="bg-orange-400 text-white font-bold text-lg px-6 py-2 rounded-full shadow-lg group-hover:bg-red-500 group-hover:text-white ">
                    ${Number(item.price).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Food Info */}
              <div className="text-center pt-4">
                <h3 className="text-xl sm:text-2xl font-bold text-gray-800 mb-4 group-hover:text-orange-600 transition-colors duration-300">
                  {item.name}
                </h3>
                <div className='mt-8 '>
                  <Link href={`/menu?category=${encodeURIComponent((item.category || "").replace(/\s+/g, ""))}`} className="bg-red-600 rounded-md hover:cursor-pointer hover:bg-red-700 text-white font-bold py-3 px-8 uppercase tracking-wide text-sm transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
                    VIEW MENU
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DeliciousFastFoods;
