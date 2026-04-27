"use client";
import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { MdWheelchairPickup } from "react-icons/md";
import { MdOutlineRestaurantMenu } from "react-icons/md";

const PizzaSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  const pizzas = [
    {
      id: 1,
      name: "Margherita Classic",
      price: "$40",
      image: "/Menu-Gulshan/3.png",
    },
    {
      id: 2,
      name: "Pepperoni Feast",
      price: "$42",
      image: "/Menu-Gulshan/2.png",
    },
    {
      id: 3,
      name: "Vegetarian Supreme",
      price: "$38",
      image: "/Menu-Gulshan/3.png",
    },
    {
      id: 4,
      name: "BBQ Chicken",
      price: "$44",
      image: "/Menu-Gulshan/4.png",
    },
  ];

  const total = pizzas.length;

  const getPrev = (i) => (i - 1 + total) % total;
  const getNext = (i) => (i + 1) % total;

  const goNext = () => setCurrentIndex((i) => getNext(i));
  const goPrev = () => setCurrentIndex((i) => getPrev(i));

  // Optional auto-play (can be disabled by commenting out)
  useEffect(() => {
    const id = setInterval(goNext, 7000);
    return () => clearInterval(id);
  }, []);

  const visibleIds = useMemo(() => {
    const center = currentIndex;
    return [getPrev(center), center, getNext(center)];
  }, [currentIndex]);

  // Floting image
  const [floatingVeggies, setFloatingVeggies] = useState([]);

  const vegetables = [

    { image: "/images/imgi_28_about-shape-1.2.png" },
    { image: "/sm-tomatto.png" },
    { image: "/images/imgi_69_blog-1-2.png" },
  ];

  useEffect(() => {
    const positions = [
      { x: 25, y: 70 }, // left side
      { x: 2, y: 2 },
      { x: 90, y: 70 }, // right side
      { x: 80, y: 13 }, // right side
    ];

    const initialVeggies = vegetables.map((veg, i) => ({
      id: i,
      veggie: veg.image,
      x: positions[i].x,
      y: positions[i].y,
      rotation: Math.random() * 360,
      scale: 0.8 + Math.random() * 0.4,
      animationDuration: 3 + Math.random() * 4,
    }));

    setFloatingVeggies(initialVeggies);
  }, []);

  return (
    <section id='home' className="relative w-full bg-[#072f25] overflow-hidden">
      <div className="w-full px-4 sm:px-6 lg:px-12 py-8 sm:py-10 md:py-14 flex flex-col justify-between min-h-[580px] sm:min-h-[650px] md:min-h-[820px]">
        {/* Floating Vegetables */}
        {floatingVeggies.map((veggie) => (
          <div
            key={veggie.id}
            className="absolute pointer-events-none opacity-80 hidden md:block"
            style={{
              left: `${veggie.x}%`,
              top: `${veggie.y}%`,
              transform: `rotate(${veggie.rotation}deg) scale(${veggie.scale})`,
              animation: `float ${veggie.animationDuration}s ease-in-out infinite alternate`,
            }}
          >
            <Image
              src={veggie.veggie}
              alt="vegetable"
              height={300}
              width={300}
              className="max-w-[100px] md:max-w-[180px]"
            />
          </div>
        ))}

        {/* Hero Content - Order 2 on mobile, Order 1 on desktop */}
        <div className="text-center mb-2 sm:mb-3 px-2 order-2 sm:order-1">
          <p className="text-yellow-400 tracking-widest uppercase font-normal font-bangers text-sm sm:text-base md:text-xl mb-1 sm:mb-2">
            WELCOME TO Bangladeshi Restaurant
          </p>
          <h3 className="text-white font-bold md:font-extrabold leading-tight text-3xl sm:text-4xl md:text-5xl lg:text-7xl uppercase font-barlow">
            gulshan cafe and sweets
          </h3>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 md:gap-5 pt-4 sm:pt-5">
            <Link
              href="/menu"
              className="flex items-center justify-center gap-2 bg-red-600 hover:cursor-pointer hover:bg-red-700 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 min-w-[160px] sm:min-w-[180px] h-[48px] sm:h-[56px] rounded-lg uppercase tracking-wide text-sm sm:text-base transition-all duration-300  hover:scale-105"
            >
              <MdOutlineRestaurantMenu className="text-xl sm:text-2xl flex-shrink-0" />
              <span>View Menu</span>
            </Link>
            <Link
              href="/dine-in"
              className="flex items-center justify-center gap-2 bg-red-600 hover:cursor-pointer hover:bg-red-700 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 min-w-[160px] sm:min-w-[180px] h-[48px] sm:h-[56px] rounded-lg uppercase tracking-wide text-sm sm:text-base transition-all duration-300 shadow-lg hover:shadow-xl hover:scale-105"
            >
              <MdWheelchairPickup className="text-xl sm:text-2xl flex-shrink-0" />
              <span>Dine IN</span>
            </Link>
          </div>
        </div>

        {/* Image Slider - Order 1 on mobile, Order 2 on desktop */}
        <div className="relative h-[320px] sm:h-[420px] md:h-[680px] order-1 sm:order-2">
          {pizzas.map((pizza, idx) => {
            const position =
              idx === visibleIds[1]
                ? "center"
                : idx === visibleIds[0]
                  ? "left"
                  : idx === visibleIds[2]
                    ? "right"
                    : "hidden";

            const base =
              "absolute top-1/2 left-1/2 flex items-center justify-center will-change-transform transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]";

            const classesByPos = {
              center: "z-20 opacity-100",
              left: "z-10 opacity-70 sm:opacity-95 hidden sm:flex",
              right: "z-10 opacity-70 sm:opacity-95 hidden sm:flex",
              hidden: "z-0 opacity-0 pointer-events-none",
            };

            // Responsive offset - smaller on mobile
            const transformByPos = {
              center: `translate(-50%, -50%) scale(0.9)`,
              left: `translate(calc(-50% - 28vw), -50%) scale(0.65)`,
              right: `translate(calc(-50% + 28vw), -50%) scale(0.65)`,
              hidden: `translate(-50%, -50%) scale(0.5)`,
            };

            return (
              <div
                key={pizza.id}
                className={`${base} ${classesByPos[position]}`}
                style={{ transform: transformByPos[position] }}
              >
                <div
                  className="relative rounded-full   h-[260px] w-[260px] sm:h-[320px] sm:w-[320px] md:h-[500px] md:w-[500px] lg:h-[600px] lg:w-[600px]"
                >
                  <Image
                    src={pizza.image}
                    alt={pizza.name}
                    fill
                    sizes="(max-width: 640px) 300px, (max-width: 768px) 320px, 600px"
                    className="object-contain rounded-full"
                    priority={idx === currentIndex}
                  />
                </div>
              </div>
            );
          })}

          {/* Arrow Navigation - Only visible on tablet and desktop */}
          <button
            onClick={goPrev}
            aria-label="Previous"
            className="hidden sm:flex absolute cursor-pointer left-2 md:left-6 top-1/2 -translate-y-1/2 z-30 items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-white/40 text-white/90 hover:text-white hover:bg-white/10 hover:border-white/60 backdrop-blur-md transition-all duration-300 hover:scale-110"
          >
            <span className="text-xl md:text-2xl">←</span>
          </button>
          <button
            onClick={goNext}
            aria-label="Next"
            className="hidden sm:flex absolute cursor-pointer right-2 md:right-6 top-1/2 -translate-y-1/2 z-30 items-center justify-center w-12 h-12 md:w-14 md:h-14 rounded-full border-2 border-white/40 text-white/90 hover:text-white hover:bg-white/10 hover:border-white/60 backdrop-blur-md transition-all duration-300 hover:scale-110"
          >
            <span className="text-xl md:text-2xl">→</span>
          </button>

        </div>

        {false && <div className="mt-8 flex justify-center gap-2" />}
      </div>

      {/* Animations */}
      <style jsx>{`
        @keyframes float {
          0% {
            transform: translateY(0px) rotate(0deg);
          }
          100% {
            transform: translateY(-20px) rotate(10deg);
          }
        }
      `}</style>
    </section>
  );
};

export default PizzaSlider;
