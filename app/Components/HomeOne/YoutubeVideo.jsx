"use client";
import React, { useState } from "react";
import { Play, ArrowUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
const YoutubeVideo = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const baseVideoUrl =
    "https://www.youtube.com/embed/030lQjYTYC4?si=9_AUzLh9GxLXUs4K";
  const videoSrc = `${baseVideoUrl}${isPlaying ? "&autoplay=1&mute=1" : ""}`;

  const handlePlayClick = () => {
    setIsPlaying(true);
  };

  return (
    <section className="relative bg-white py-10 sm:py-14 lg:py-24 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Main Container with Curved Design */}
      <div className="max-w-6xl xl:max-w-[1500px] mx-auto">
        <div className="relative tv overflow-hidden py-8 sm:py-12 lg:py-16 px-4 sm:px-6 lg:px-16 shadow-2xl">
          {/* Content Grid */}
          <div className="tv-content grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 lg:gap-16 items-center">
            {/* Left Side - Video/Image */}
            <div className="relative col-span-12 lg:col-span-7 w-full max-w-3xl mx-auto">
              <div className="relative overflow-hidden group bg-white/10 p-3 sm:p-5">
                {/* Restaurant Interior Image */}
                <div className="">
                  <iframe
                    className="h-[500px] w-full"
                    src={videoSrc}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    referrerPolicy="strict-origin-when-cross-origin"
                    loading="lazy"
                    allowFullScreen
                  ></iframe>
                </div>

                {/* Play Button Overlay */}
                <div
                  className={`absolute inset-0 flex items-center justify-center transition-opacity duration-200 cursor-pointer ${
                    isPlaying ? "opacity-0 pointer-events-none cursor-pointer" : "pointer-events-none"
                  }`}
                >
                  <button
                    onClick={handlePlayClick}
                    className="pointer-events-auto  cursor-pointer w-14 h-14 sm:w-16 sm:h-16 md:w-20 md:h-20 bg-white bg-opacity-90 rounded-full flex items-center justify-center shadow-2xl hover:bg-opacity-100 transition-all duration-300 hover:scale-110 group"
                    aria-label="Play video"
                  >
                    <Play
                      className="w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 text-green-500 ml-1"
                      fill="currentColor"
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* Right Side - Content */}
            <div className="relative text-white col-span-12 lg:col-span-5 text-center lg:text-left space-y-6 max-w-xl mx-auto lg:mx-0">
              <div className="mx-auto lg:mx-0">
                <div className="text-[#ff9924] tracking-[0.2em] uppercase font-normal font-bangers text-lg sm:text-xl mb-2 break-words">
                  Visit Our Restuarent
                </div>
                <h1 className="text-white font-extrabold leading-tight text-[clamp(24px,6vw,48px)] uppercase font-barlow mb-4">
                  We Are Open !
                </h1>

                <Image
                  src="/images/imgi_36_title-shape2.png"
                  alt="title shape"
                  width={290}
                  height={24}
                  className="object-contain text-center mx-auto w-full max-w-[220px] sm:max-w-[260px]"
                />
              </div>

              {/* Hours */}
              <div className="bg-white/5 backdrop-blur rounded-2xl p-4 sm:p-6 border border-white border-opacity-20">
                <div className="text-center">
                  <h3 className="font-bold text-base sm:text-lg mb-3 text-white">
                    Open Daily
                  </h3>
                  <div className="space-y-1">
                    <p className="text-lg sm:text-2xl font-bold text-white">8:00 AM - 12:00 AM</p>
                    <p className="text-base sm:text-lg text-white/80">Monday - Sunday</p>
                  </div>
                </div>
              </div>

              {/* Book Button */}
              <div className="text-center lg:text-left">
                <Link href='/dine-in' className="inline-flex w-full sm:w-auto items-center justify-center bg-white text-green-600 font-bold text-sm sm:text-base py-3 px-5 sm:py-4 sm:px-8 rounded-lg hover:bg-gray-100 transition-colors duration-300 shadow-lg hover:shadow-xl transform hover:scale-105">
                  Book Your TABLE
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to Top */}
      <Link href='#home'  className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 w-10 h-10 sm:w-12 sm:h-12 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-50 group">
        <ArrowUp className="w-6 h-6 group-hover:transform group-hover:-translate-y-1 transition-transform duration-300" />
      </Link>

      {/* Custom CSS for .tv */}
      <style jsx>{`
        .tv {
          position: relative;
          width: 100%;
          height: 100%;
          margin: 20px 0;
          background: #3f9065;
          border-radius: 32px;
          z-index: 0;
          color: white;
          text-align: center;
          text-indent: 0.1em;
        }
        .tv:before {
          content: "";
          position: absolute;
          top: 10%;
          bottom: 10%;
          right: 2%;
          left: 2%;
          background: inherit;
          border-radius: 32px;
          z-index: 0;
        }
        .tv-content {
          position: relative;
          z-index: 1;
        }
        .video-container {
          position: relative;
          width: 100%;
          max-width: 100%;
          padding-top: 56.25%;
          overflow: hidden;
          border-radius: 28px;
        }
        .youtube {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 100%;
          border: 0;
          border-radius: inherit;
        }
        @supports (aspect-ratio: 16 / 9) {
          .video-container {
            padding-top: 0;
            aspect-ratio: 16 / 9;
          }
          .youtube {
            position: relative;
            width: 100%;
            height: 100%;
          }
        }
        @media (min-width: 768px) {
          .tv {
            border-radius: 44px;
          }
          .video-container {
            border-radius: 32px;
          }
          .tv:before {
            border-radius: 40px;
            right: 1.5%;
            left: 1.5%;
          }
        }
        @media (min-width: 1024px) {
          .tv {
            border-radius: 53% / 12%;
          }
          .tv:before {
            border-radius: 5% / 50%;
            right: -5%;
            left: -5%;
          }
          .video-container {
            border-radius: 53% / 12%;
          }
        }
      `}</style>
    </section>
  );
};

export default YoutubeVideo;
