import React from "react";
import ContactHeader from "../Components/Contact/ContactHeader";
import ContactForm from "../Components/Contact/ContactForm";
import RestaurantLocation from "../Components/Contact/RestaurantLocation";
// import RestaurantFooter from "../Components/Contact/RestaurantFooter";
import Navbar from "../Components/Common/Navbar";
import Footer from "../Components/Common/Footer";
import MobileBottomNav from "../Components/Common/MobileBottomNav";

const page = () => {
  return (
    <div className="pb-20 lg:pb-0">
      <Navbar />
      <ContactHeader />
      <ContactForm />
      <RestaurantLocation />
      {/* <RestaurantFooter/> */}
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default page;
