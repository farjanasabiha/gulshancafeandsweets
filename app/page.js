
import React from "react";
import PizzaSlider from "./Components/HomeOne/PizzaSlider";
import About from "./Components/HomeOne/About";
import FastFoodCategorySlider from "./Components/HomeOne/FastFoodCategorySlider";
import DeliciousFastFoods from "./Components/HomeOne/DeliciousFastFoods";
import FastFoodMenu from "./Components/HomeOne/FastFoodMenu";
import NewsAndBlogs from "./Components/HomeOne/NewsAndBlogs/NewsAndBlogs";
// import FoodGallerySlider from '../Components/HomeOne/FoodGallerySlider';
import CTA from "./Components/HomeOne/CTA";
import TestimonialsSection from "./Components/HomeOne/TestimonialsSection";
import YoutubeVideo from "./Components/HomeOne/YoutubeVideo";
import Footer from "./Components/Common/Footer";
import Navbar from "./Components/Common/Navbar";
import Topbar from "./Components/Common/Topbar";
import MobileBottomNav from "./Components/Common/MobileBottomNav";

const page = () => {
  return (
    <div className="pb-20 lg:pb-0">
      <Topbar />
      <Navbar />
      <PizzaSlider />
      <About />
      <FastFoodCategorySlider />
      <DeliciousFastFoods />
      <FastFoodMenu />
      <CTA />
      <TestimonialsSection />
      <NewsAndBlogs />
      <YoutubeVideo />
      <Footer />
      <MobileBottomNav />
    </div>
  );
};

export default page;