"use client";
import ConfirmationPage from '../Components/RestaurantOrderingSystem/pages/ConfirmationPage';
import Navbar from '../Components/Common/Navbar';
import Footer from '../Components/Common/Footer';
import NoSSR from '../Components/Common/NoSSR';

export default function Confirmation() {
  return (
    <>
      <Navbar />
      <NoSSR
        fallback={
          <div className="bg-white min-h-screen flex items-center justify-center">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading confirmation...</p>
            </div>
          </div>
        }
      >
        <ConfirmationPage />
      </NoSSR>
      <Footer />
    </>
  );
}
