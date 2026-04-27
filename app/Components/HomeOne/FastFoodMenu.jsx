"use client";
import React, { useState, useEffect } from "react";
import Image from "next/image";
import { MdOutlineRestaurantMenu } from "react-icons/md";
import { FaRegArrowAltCircleDown } from "react-icons/fa";
import Link from "next/link";
import { MenuService } from "../RestaurantOrderingSystem/services/menuService";

const FastFoodMenu = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [menuData, setMenuData] = useState({});
  const [categoryDisplayNames, setCategoryDisplayNames] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const { menuData: fetchedData, categoryDisplayNames: fetchedNames } = await MenuService.fetchMenuData();
        setMenuData(fetchedData || {});
        setCategoryDisplayNames(fetchedNames || {});
      } catch (error) {
        console.error("Error fetching menu:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchMenu();
  }, []);

  const tabs = Object.keys(menuData);

  if (isLoading) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>;
  }


  return (
    <div className="min-h-screen bg-white px-4">
      <div className="max-w-[1600px] mx-auto py-24">
        {/* Header */}
        <div className="text-center mx-auto mb-8">
          <div className="text-[#ff9924] tracking-widest uppercase font-normal font-bangers text-xl mb-2 ">
            Menu Card
          </div>
          <h1 className="text-black font-extrabold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-8">
            OUR FOODS <span className="text-red-500">MENU CARD</span>
          </h1>

          <Image
            src="/title-shape.png"
            alt="title shape"
            width={290}
            height={24}
            className="object-contain text-center mx-auto"
          />
        </div>

        <div className="grid lg:grid-cols-12 lg:gap-3 xl:gap-8 items-center">
          {/* Left Side - Food Images */}
          <div className="w-full h-full overflow-hidden rounded-t-full rounded-bl-full col-span-3 hidden lg:block">
            <Image
              src="/menuLeft.png"
              alt="vegetable"
              height={800}
              width={800}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Right Side - Menu Card */}
          <div className="col-span-6">
            <div className="p-4 md:p-6 w-full">
              {/* Navigation Tabs */}
              <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-3">
                {tabs.map((tab, index) => (
                  <button
                    key={index}
                    onClick={() => setActiveTab(index)}
                    className={`px-3 md:px-6 py-2 md:py-3 rounded-full font-medium text-xs md:text-sm transition-all duration-300 hover:cursor-pointer ${index === activeTab
                      ? "bg-red-500 text-white shadow-lg transform scale-105 font-inter font-semibold text-xl"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200  font-inter font-semibold text-xl"
                      }`}
                  >
                    {categoryDisplayNames[tab] || tab}
                  </button>
                ))}
              </div>

              {/* Menu Items */}
              <div className="space-y-3 h-[450px] overflow-y-auto custom-scrollbar pr-2">
                {menuData[tabs[activeTab]]?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 px-3 py-2 rounded-xl hover:cursor-pointer transition-all duration-300 group"
                  >
                    {/* Item Image */}
                    <div>
                      <MdOutlineRestaurantMenu className="text-2xl text-black group-hover:text-red-500 transition-colors duration-300" />
                    </div>

                    {/* Item Details */}
                    <div className="flex-grow">
                      <h3 className="font-bold text-gray-800 text-lg md:text-xl mb-1 group-hover:text-red-500 transition-colors duration-300">
                        {item.name}
                      </h3>
                    </div>

                    {/* Dotted Line */}
                    <div className="hidden max-w-44 sm:flex flex-grow border-b-2 border-dotted border-[#3f9065] mx-4 -mb-5"></div>

                    {/* Price */}
                    <div className="flex-shrink-0">
                      <span className="text-2xl md:text-3xl font-bold text-gray-800 group-hover:text-red-500 transition-colors duration-300">
                        ${item.dineInPrice || item.price}
                      </span>
                    </div>

                  </div>
                ))}
              </div>

              {/* Button */}
              <div className="text-center mt-6">
                <Link href='/menu' className="group inline-flex items-center px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-red-500 to-orange-500 text-white font-semibold rounded-full shadow-lg hover:shadow-2xl transform hover:scale-105 transition-all duration-300 hover:from-red-600 hover:to-orange-600">
                  <span className="mr-2 sm:mr-3 text-sm sm:text-lg">FULL MENU</span>
                  <div className="w-7 h-7 sm:w-8 sm:h-8 bg-white bg-opacity-20 rounded-full flex items-center justify-center group-hover:bg-opacity-30 transition-all duration-300">
                    <FaRegArrowAltCircleDown className="w-5 h-5 sm:w-6 sm:h-6 text-red-700" />
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Right Side - Chef Image */}
          <div className="w-full h-full overflow-hidden rounded-tr-full rounded-b-full col-span-3 hidden lg:block">
            <Image
              src="/Resto.png"
              alt="chef"
              height={800}
              width={800}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FastFoodMenu;
