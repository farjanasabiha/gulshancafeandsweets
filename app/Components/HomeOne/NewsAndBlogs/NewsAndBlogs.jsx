"use client";
import React, { useRef } from "react";
import {ArrowLeft, ArrowRight, Menu } from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import Image from "next/image";
// Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "./style.css";

// Swiper modules
import { Navigation, Autoplay } from "swiper/modules";
import Link from "next/link";

const NewsAndBlogs = () => {
  const blogs = [
    {
      id: 1,
      title: "Butter Chicken is a rich, creamy, and mildly spiced chicken dish.",
      category: "Meat",
      image: "/Menu-Gulshan/VegeAndSnacks/Butter-Chicken.JPG",
    },
    {
      id: 2,
      title: "Singara is a crispy, savory Bangladeshi snack filled with spicy potatoes.",
      category: "Snacks",
      image: "/Menu-Gulshan/VegeAndSnacks/Singara.JPG",
    },
    {
      id: 3,
      title: "Daal Puri is a soft, fried flatbread stuffed with seasoned lentils.",
      category: "Snacks",
      image: "/Menu-Gulshan/VegeAndSnacks/Daal Puri.JPG",
    },
    {
      id: 4,
      title: "Chicken Malai Kabab is a creamy, tender, melt-in-your-mouth grilled chicken dish.",
      category: "Snacks",
      image: "/Menu-Gulshan/VegeAndSnacks/Chicken Malai Kabab.WEBP",
    },
    {
      id: 5,
      title: "Chicken Biryani is a fragrant, flavorful rice dish layered with spiced chicken.",
      category: "Biriyani",
      image: "/Menu-Gulshan/Meat/Chicken Biriyani.JPG",
    },
    {
      id: 6,
      title: "Goat Curry is a rich, slow-cooked dish with tender meat and warm spices.",
      category: "Meat",
      image: "/Menu-Gulshan/Meat/Goat Curry.JPG",
    },
    {
      id: 7,
      title: "Chot Poti is a spicy and tangy Bangladeshi street snack.",
      category: "Snacks",
      image: "/Menu-Gulshan/VegeAndSnacks/Chot Poti.JPG",
    },
  ];

  // Swiper refs for custom navigation
  const prevRef = useRef(null);
  const nextRef = useRef(null);
  const swiperRef = useRef(null);

  const setPrevRef = (el) => {
    prevRef.current = el;
  };

  const setNextRef = (el) => {
    nextRef.current = el;
  };

  return (
    <div className="bg-[#f7f2e2]">
      <div className="max-w-[1500px] mx-auto bg-[#f7f2e2] py-24 px-5">
        {/* Header */}
        <div className="text-center mx-auto mb-8">
          <div className="text-[#ff9924] tracking-widest font-medium font-bangers italic mb-2 ">
            Our Blogs
          </div>
          <h1 className="text-black font-extrabold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-8">
            Our News And <span className="text-red-500">Blogs</span>
          </h1>

          <Image
            src="/title-shape.png"
            alt="title shape"
            width={290} // natural width
            height={24} // natural height
            className="object-contain text-center mx-auto"
          />
        </div>

        {/* Swiper with custom nav */}
        <div className="py-10 relative">
          {/* Navigation Buttons */}
          <div className="absolute inset-x-0 bottom-0 flex justify-center gap-4 z-20">
            <button
              ref={setPrevRef}
              aria-label="Previous"
              className="bg-red-600 p-3 rounded-full shadow-md hover:bg-red-700  hover:cursor-pointer"
            >
              <ArrowLeft className="w-6 h-6 text-white" />
            </button>
            <button
              ref={setNextRef}
              aria-label="Next"
              className="bg-red-600 p-3 rounded-full shadow-md hover:bg-red-700 hover:cursor-pointer"
            >
              <ArrowRight className="w-6 h-6 text-white" />
            </button>
          </div>

          <Swiper
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            onBeforeInit={(swiper) => {
              // 👇 This ensures Swiper gets the actual button elements
              swiper.params.navigation.prevEl = prevRef.current;
              swiper.params.navigation.nextEl = nextRef.current;
            }}
            slidesPerView={1}
            spaceBetween={30}
            loop={true}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false,
            }}
            speed={1000}
            breakpoints={{
              768: { slidesPerView: 2 },
              1024: { slidesPerView: 3 },
            }}
            navigation={{
              prevEl: prevRef.current,
              nextEl: nextRef.current,
            }}
            modules={[Navigation, Autoplay]}
            className="bg-[#f7f2e2]"
          >
            {blogs.map((blog) => (
              <SwiperSlide key={blog.id}>
                <div className="bg-[#f7f2e2] text-left group hover:cursor-pointer pb-10">
                  {/* Image */}
                  <div className="h-[300px] w-full rounded-2xl overflow-hidden">
                    <Image
                      src={blog.image}
                      alt={blog.title}
                      width={400}
                      height={500}
                      className="w-full h-[300px] object-cover rounded-2xl group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>

                  {/* Content */}
                  <div className="pt-6 lg:pt-8">
                    {/* Meta */}
                    <div className="flex flex-wrap items-center gap-4 mb-4 text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <Menu className="w-4 h-4 text-red-500" />
                        <span>{blog.category}</span>
                      </div>
                    </div>

                    {/* Title */}
                    <h2 className="text-left text-xl lg:text-2xl font-bold text-gray-800 mb-6 leading-tight group-hover:text-red-600 transition-colors duration-300">
                      {blog.title}
                    </h2>

                    {/* Button */}
                    <Link
                      href="/contact"
                      className="text-left bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-lg shadow-md"
                    >
                      Contact Us
                    </Link>
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
        </div>
      </div>
    </div>
  );
};

export default NewsAndBlogs;
