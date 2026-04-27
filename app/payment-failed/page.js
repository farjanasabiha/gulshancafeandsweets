"use client";
import PaymentFailedPage from '../Components/RestaurantOrderingSystem/pages/PaymentFailedPage';
import Navbar from '../Components/Common/Navbar';
import Footer from '../Components/Common/Footer';
import NoSSR from '../Components/Common/NoSSR';

export default function PaymentFailed() {
  return (
    <>
      <Navbar />
      <NoSSR
        fallback={
          <div className="bg-white min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-red-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </div>
          </div>
        }
      >
        <PaymentFailedPage />
      </NoSSR>
      <Footer />
    </>
  );
}
