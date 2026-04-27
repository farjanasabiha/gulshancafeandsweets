'use client'
import React from 'react';
import Navbar from '../Components/Common/Navbar';
import DineInPage from '../Components/RestaurantOrderingSystem/pages/DineInPage';
import MobileBottomNav from '../Components/Common/MobileBottomNav';
import Footer from '../Components/Common/Footer';
export default function DineIn() {
  return (
    <div className="pb-20 lg:pb-0 bg-white">
      {/* <div className="w-full h-screen bg-gradient-to-bl from-teal-400 to-blue-500 flex flex-col justify-center items-center text-white">
        <h1 className="text-5xl">
          We are <b>Almost</b> there!
        </h1>
        <p>Stay tuned for something amazing!!!</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mt-10 lg:mt-20">
          <div className="bg-transparent border text-center">
            <p className="text-5xl px-10 py-5">2</p>
            <hr />
            <p className="px-10 py-5">days</p>
          </div>

          <div className="bg-transparent border text-center">
            <p className="text-5xl px-10 py-5">00</p>
            <hr />
            <p className="px-10 py-5">hours</p>
          </div>

          <div className="bg-transparent border text-center">
            <p className="text-5xl px-10 py-5">00</p>
            <hr />
            <p className="px-10 py-5">mins</p>
          </div>

          <div className="bg-transparent border text-center">
            <p className="text-5xl px-10 py-5">00</p>
            <hr />
            <p className="px-10 py-5">secs</p>
          </div>
        </div>
      </div> */}
      <Navbar />
      <DineInPage />
      <MobileBottomNav />
      <Footer />
    </div>
  );
}