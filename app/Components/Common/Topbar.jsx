import React from 'react';
import { MdEmail } from "react-icons/md";
import { FaFacebookF } from "react-icons/fa";
import { IoLogoInstagram } from "react-icons/io5";
import { BsTwitterX } from "react-icons/bs";
import { FaLinkedinIn } from "react-icons/fa";
import { LuMapPin } from "react-icons/lu";
import { MdOutlineMail } from "react-icons/md";
import { IoTimeOutline } from "react-icons/io5";


const Topbar = () => {
  return (
    <div className="hidden sm:block w-full bg-[#072f25] text-white">
      <div className="h-9 sm:h-10 px-4 sm:px-6 md:px-10 xl:px-20 flex items-center justify-between">
        <div className="flex items-center justify-between w-full">
          {/* Left Side - Hidden on mobile, visible on sm and up */}
          <div className="flex items-center gap-4 lg:gap-6 text-xs sm:text-sm">
            <div className="hidden md:flex items-center gap-1 sm:gap-2">
              <LuMapPin className="text-lg" />
              <p className="text-xs sm:text-sm font-semibold">315 Central Ave, Albany, NY 12206, United States</p>
            </div>
            <div className="hidden lg:flex items-center gap-1 sm:gap-2  font-semibold">
              <MdOutlineMail className="text-lg" />
              <p className="text-xs sm:text-sm">info@gulshancafeny.com</p>
            </div>
            <div className="hidden xl:flex items-center gap-1 sm:gap-2">
              <IoTimeOutline className="text-lg" />
              <p className="text-xs sm:text-sm font-semibold">
                Opening Hours: Mon - Sun 8:00 AM - 12:00 AM
              </p>
            </div>
          </div>

          {/* Right Side - Centered on mobile, right-aligned on larger screens */}
          <div className="flex items-center justify-center md:justify-end gap-3 sm:gap-5 w-full md:w-auto">
            <a
              href="https://www.facebook.com/p/Gulshan-Cafe-and-Sweets-61575935852479/"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-7 h-7 flex items-center justify-center border border-white/60 rounded-full cursor-pointer 
               hover:bg-amber-500 hover:border-amber-500 hover:scale-110 hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(245,158,11,0.4)]
               transition-all duration-300 ease-out"
            >
              <FaFacebookF className="text-white text-xs group-hover:text-white" />
            </a>
            <a
              href="https://www.facebook.com/p/Gulshan-Cafe-and-Sweets-61575935852479/"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-7 h-7 flex items-center justify-center border border-white/60 rounded-full cursor-pointer 
               hover:bg-amber-500 hover:border-amber-500 hover:scale-110 hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(245,158,11,0.4)]
               transition-all duration-300 ease-out"
            >
              <IoLogoInstagram className="text-white text-xs group-hover:text-white" />
            </a>
            <a
              href="https://www.facebook.com/p/Gulshan-Cafe-and-Sweets-61575935852479/"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-7 h-7 flex items-center justify-center border border-white/60 rounded-full cursor-pointer 
               hover:bg-amber-500 hover:border-amber-500 hover:scale-110 hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(245,158,11,0.4)]
               transition-all duration-300 ease-out"
            >
              <BsTwitterX className="text-white text-xs group-hover:text-white" />
            </a>
            <a
              href="https://www.facebook.com/p/Gulshan-Cafe-and-Sweets-61575935852479/"
              target="_blank"
              rel="noopener noreferrer"
              className="group w-7 h-7 flex items-center justify-center border border-white/60 rounded-full cursor-pointer 
               hover:bg-amber-500 hover:border-amber-500 hover:scale-110 hover:-translate-y-0.5 hover:shadow-[0_4px_15px_rgba(245,158,11,0.4)]
               transition-all duration-300 ease-out"
            >
              <FaLinkedinIn className="text-white text-xs group-hover:text-white" />
            </a>
</div>



        </div>
      </div>
    </div>
  );
};

export default Topbar;
