"use client";
import React from "react";
import Image from "next/image";
import { Star, Quote, MapPin } from "lucide-react";

const TestimonialsSection = () => {
  const testimonials = [
    {
      id: 1,
      name: "Mohammad Rahman",
      location: "Albany, NY",
      rating: 5,
      quote:
        "Best Bangladeshi food in Albany! The Kacchi Biryani is absolutely authentic and reminds me of home. The staff is friendly and the sweets are always fresh. Highly recommend!",
    },
    {
      id: 2,
      name: "Sarah Ahmed",
      location: "Schenectady, NY",
      rating: 5,
      quote:
        "Amazing halal food with generous portions! Their Chicken Biryani and Rosogullah are to die for. Perfect place for family dinners. The catering service was exceptional!",
    },
    {
      id: 3,
      name: "James Wilson",
      location: "Troy, NY",
      rating: 5,
      quote:
        "Discovered this gem recently and now I'm hooked! The Shorshe Ilish is the best I've had. Great prices, authentic taste, and wonderful service. A must-visit!",
    },
    {
      id: 4,
      name: "Fatima Khan",
      location: "Albany, NY",
      rating: 5,
      quote:
        "We order from Gulshan Cafe every week! The Halal Chinese dishes are perfect for my kids, and the traditional sweets are always fresh. Best halal restaurant!",
    },
  ];

  return (
    <section className="relative bg-gradient-to-b from-gray-50 to-white py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mx-auto mb-14">
          <div className="text-[#ff9924] tracking-widest uppercase font-normal font-bangers text-xl mb-2">
            TESTIMONIALS
          </div>
          <h1 className="text-black font-extrabold leading-tight text-4xl md:text-5xl uppercase font-barlow mb-8">
            OUR CUSTOMERS <span className="text-red-500">FEEDBACK</span>
          </h1>

          <Image
            src="/title-shape.png"
            alt="title shape"
            width={290}
            height={24}
            className="object-contain text-center mx-auto"
          />
        </div>

        {/* Testimonials Grid */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
          {testimonials.map((testimonial) => (
            <div
              key={testimonial.id}
              className="group cursor-pointer bg-white rounded-2xl p-6 lg:p-8 border border-gray-100 hover:border-red-100 shadow-sm hover:shadow-xl transition-all duration-300"
            >
              {/* Quote Icon & Rating Row */}
              <div className="flex items-center justify-between mb-4">
                <Quote className="w-8 h-8 text-red-500 opacity-60" />
                <div className="flex items-center gap-1">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="w-4 h-4 fill-amber-400 text-amber-400"
                    />
                  ))}
                </div>
              </div>

                {/* Quote Text */}
              <p className="text-gray-600 text-[15px] leading-relaxed mb-6">
                "{testimonial.quote}"
                </p>

              {/* Divider */}
              <div className="w-full h-px bg-gray-100 mb-4"></div>

                {/* Customer Info */}
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-gray-800 text-base">
                        {testimonial.name}
                      </h4>
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin className="w-3 h-3 text-gray-400" />
                    <span className="text-gray-500 text-sm">
                      {testimonial.location}
                    </span>
                  </div>
                </div>
                <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center text-red-500 font-bold text-lg">
                  {testimonial.name.charAt(0)}
              </div>
              </div>
            </div>
          ))}
        </div>

        {/* Google Review Badge */}
        <div className="flex justify-center mt-10">
          <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-md border border-gray-100">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
              ))}
            </div>
            <span className="text-gray-600 text-sm font-medium">
              4.8 Rating on Google
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
