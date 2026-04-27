"use client";
import CheckoutPage from '../Components/RestaurantOrderingSystem/pages/CheckoutPage';
import Navbar from '../Components/Common/Navbar';
import Footer from '../Components/Common/Footer';
import NoSSR from '../Components/Common/NoSSR';

export default function Checkout() {
  return (
    <>
      <Navbar />
      <NoSSR
        fallback={
          <div className="bg-white min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading checkout...</p>
            </div>
          </div>
        }
      >
        <CheckoutPage />
      </NoSSR>
      <Footer />
    </>
  );
}