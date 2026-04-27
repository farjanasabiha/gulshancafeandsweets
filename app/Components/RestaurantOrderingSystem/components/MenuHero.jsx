"use client";
import React from "react";

const MenuHero = ({
  title = "",
  subtitle = "Gulshan Cafe & Sweets",
}) => {
  return (
    <>
      {/* Desktop Hero Section */}
      <div className="hidden lg:block relative overflow-hidden bg-gradient-to-r from-[#1d1a39] via-[#451952] to-[#ae445a]">
        <div className="container mx-auto px-4 py-16">
         
          <div className="text-center pb-8">
            <h1 className="text-white font-extrabold text-5xl uppercase font-barlow mb-3">
          Gulshan Menu
            </h1>
          
            <div className=" inline-block bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-6 py-2 shadow-lg ">
              <p className="text-white font-bold text-xl flex items-center gap-2">
                <span>👉</span>
                <span>🚚</span>
                FREE Delivery on Orders Over $25!
              </p>
            </div>
          </div>


        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 60L80 50C160 40 320 20 480 15C640 10 800 20 960 25C1120 30 1280 30 1360 30L1440 30V60H0Z" fill="white" />
          </svg>
        </div>
      </div>

      {/* Mobile Hero Section */}
      <div className="lg:hidden relative overflow-hidden bg-gradient-to-r from-[#1d1a39] via-[#451952] to-[#ae445a]">
        <div className="px-4 py-12">
          <div className="text-center">
            <h1 className="text-white font-extrabold text-3xl uppercase font-barlow mb-2">
              {title}
            </h1>
            <p className="text-white/70 text-sm font-inter">
              {subtitle}
            </p>
            <div className="mt-4 inline-block bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 shadow-lg animate-pulse">
              <p className="text-white font-bold text-sm flex items-center justify-center gap-2">
                <span>👉</span>
                <span>🚚</span>
                FREE Delivery on Orders Over $25!
              </p>
            </div>
          </div>
        </div>

        {/* Bottom wave */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg viewBox="0 0 1440 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
            <path d="M0 40L80 33C160 26 320 13 480 10C640 6 800 13 960 16C1120 20 1280 20 1360 20L1440 20V40H0Z" fill="white" />
          </svg>
        </div>
      </div>
    </>
  );
};

export default MenuHero;
