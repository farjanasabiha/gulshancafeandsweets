"use client";
import React, { useState, useEffect, useRef } from "react";
import { ChevronDown, ShoppingCart } from "lucide-react";
import Image from "next/image";
import { IoCallOutline } from "react-icons/io5";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRestaurantStore } from "../RestaurantOrderingSystem/store/restaurantStore";

// Animated Hamburger Component
const AnimatedHamburger = ({ isOpen, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="relative w-10 h-10 flex items-center justify-center rounded-lg bg-gradient-to-br from-[#072f25] to-[#0a4a3a] hover:from-[#0a4a3a] hover:to-[#072f25] transition-all duration-300 shadow-md hover:shadow-lg hover:scale-105 group"
      aria-label="Toggle menu"
    >
      <div className="w-5 h-4 flex flex-col justify-between items-center">
        <span
          className={`block h-0.5 w-5 bg-white rounded-full transform transition-all duration-300 ease-out origin-center ${isOpen ? "rotate-45 translate-y-[7px]" : ""
            }`}
        />
        <span
          className={`block h-0.5 w-5 bg-white rounded-full transition-all duration-300 ease-out ${isOpen ? "opacity-0 scale-0" : "opacity-100 scale-100"
            }`}
        />
        <span
          className={`block h-0.5 w-5 bg-white rounded-full transform transition-all duration-300 ease-out origin-center ${isOpen ? "-rotate-45 -translate-y-[7px]" : ""
            }`}
        />
      </div>
    </button>
  );
};

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [isClient, setIsClient] = useState(false);
  const [isHomeDropdownOpen, setIsHomeDropdownOpen] = useState(false);
  const timeoutRef = useRef(null);
  const pathname = usePathname();

  // Cart state from store
  const getTotalItems = useRestaurantStore((state) => state.getTotalItems);
  const cartCount = isClient ? getTotalItems() : 0;


  // Mobile nav items
  const navItems = [
    {
      name: "Home",
      hasDropdown: true,
      dropdownItems: [
        { name: "Demo 2", href: "/dine-in" },
        { name: "Demo 1", href: "/menu" },
      ],
    },
    { name: "Menu", href: "/menu" },
    {
      name: "Order",
      hasDropdown: true,
      dropdownItems: [
        { name: "Dine-in", href: "/dine-in" },
        { name: "Online Order", href: "/menu" },
        { name: "Track Order", href: "/track-order" },
      ],
    },
    { name: "Catering", href: "/catering" },
    { name: "Track Order", href: "/track-order" },
    { name: "Contact", href: "/contact" },
  ];

  // Scroll effect
  useEffect(() => {
    setIsClient(true);
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Prevent background scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "auto";
  }, [isMobileMenuOpen]);

  // Toggle handlers
  const toggleMobileMenu = () => setIsMobileMenuOpen(!isMobileMenuOpen);
  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setOpenDropdown(null);
  };
  const toggleDropdown = (name) =>
    setOpenDropdown(openDropdown === name ? null : name);

  // Hover for Home dropdown (desktop)
  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setIsHomeDropdownOpen(true);
  };
  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsHomeDropdownOpen(false);
    }, 150);
  };

  return (
    <>
      {/* Navbar */}
      <nav
        className={`sticky top-0 z-50 transition-all duration-500 backdrop-blur-md ${
          isClient && isScrolled
            ? "bg-white/95 shadow-lg py-2"
            : "bg-white shadow-sm py-3 sm:py-4"
        }`}
      >
        <div className="px-4 sm:px-6 md:px-10 xl:px-20 h-14 sm:h-16 lg:h-[72px] flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            onClick={closeMobileMenu}
            className="flex-shrink-0 group relative"
          >
            {/* Glow effect on hover */}
            <div className="absolute inset-0 bg-gradient-to-r from-amber-400/0 via-amber-400/20 to-amber-400/0 rounded-xl opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 -z-10" />

            <div className="relative flex items-center gap-2 p-1 rounded-xl transition-all duration-300 group-hover:scale-[1.02]">
              <Image
                src="/logoo.png"
                width={200}
                height={200}
                alt="Gulshan Cafe and Sweets"
                className="w-24 h-auto sm:w-28 md:w-36 lg:w-44 transition-all duration-300 drop-shadow-sm group-hover:drop-shadow-md"
                priority
              />
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-16">
            {/* <Link
              href="/"
              className="text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg"
            >
              Home
            </Link> */}

            <div className="relative group">
              <button className="flex items-center gap-1 text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg">
                Home
                <ChevronDown className="h-4 w-4 group-hover:rotate-180 transition-transform" />
              </button>
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50">
                <div className="py-2">
                  <Link
                    href="/"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-red-500"
                  >
                    Demo One
                  </Link>
                  <Link
                    href="/home-two"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-red-500"
                  >
                    Demo Two
                  </Link>
                  <Link
                    href="/home-three"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-red-500"
                  >
                    Demo Three
                  </Link>
                </div>
              </div>
            </div>

            {/* Other links */}
            <Link
              href="/menu"
              className="text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg"
            >
              Menu
            </Link>

            <div className="relative group">
              <button className="flex items-center gap-1 text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg">
                Order
                <ChevronDown className="h-4 w-4 group-hover:rotate-180 transition-transform" />
              </button>
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-md shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform translate-y-2 group-hover:translate-y-0 z-50">
                <div className="py-2">
                  <Link
                    href="/dine-in"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-red-500"
                  >
                    Dine-in
                  </Link>
                  <Link
                    href="/menu"
                    className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:text-red-500"
                  >
                    Online Order
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/catering"
              className="text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg"
            >
              Catering
            </Link>

            <Link
              href="/track-order"
              className="text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg"
            >
              Track Order
            </Link>

            <Link
              href="/contact"
              className="text-black font-semibold hover:text-red-500 transition-colors font-barlow text-lg"
            >
              Contact
            </Link>
          </div>

          {/* Desktop CTA */}
          <div className="hidden lg:flex items-center gap-5">
            <a
              href="tel:+1518-907-4001"
              className="flex items-center gap-2.5 px-5 py-3 rounded-full bg-gradient-to-r from-[#072f25] to-[#0a4a3a] hover:from-[#0a4a3a] hover:to-[#072f25] transition-all duration-300 group shadow-md hover:shadow-lg hover:scale-105"
            >
              <IoCallOutline className="text-white text-xl animate-pulse" />
              <p className="text-white text-base font-bold tracking-wide">
                +1 518-907-4001
              </p>
            </a>
            {isClient && pathname !== "/catering" && (
              <Link
                href="/cart"
                className="relative p-2.5 rounded-full bg-gray-100 hover:bg-amber-100 transition-colors duration-200 group"
              >
                <ShoppingCart className="w-5 h-5 text-[#072f25] group-hover:text-amber-600 transition-colors" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-medium animate-pulse">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
            )}
            <Link
              href="/menu"
              className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-semibold py-2.5 px-5 rounded-lg uppercase tracking-wide text-sm transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 cursor-pointer"
            >
              Order Now
            </Link>
          </div>

          {/* Mobile Toggle */}
          <div className="lg:hidden flex items-center gap-3">
            {/* Mobile Cart Icon */}
            {isClient && pathname !== "/catering" && (
              <Link
                href="/cart"
                className="relative p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <ShoppingCart className="w-5 h-5 text-[#072f25]" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center font-medium">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
            )}
            {/* Animated Hamburger */}
            <AnimatedHamburger
              className="cursor-pointer"
              isOpen={isMobileMenuOpen}
              onClick={toggleMobileMenu}
            />
          </div>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-72 sm:w-80 bg-white shadow-xl z-[9999] transition-transform duration-300 ease-in-out transform ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo Section */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <Link href="/" onClick={closeMobileMenu}>
            <Image
              src="/logoo.png"
              width={140}
              height={120}
              alt="Gulshan Cafe and Sweets"
              className="w-32 h-auto"
            />
          </Link>
          <AnimatedHamburger isOpen={true} onClick={closeMobileMenu} />
        </div>

        {/* Mobile Nav */}
        <div className="flex flex-col py-4 px-2 overflow-y-auto h-[calc(100%-180px)]">
          {navItems.map((item) => (
            <div key={item.name} className="flex flex-col">
              {item.hasDropdown ? (
                <>
                  <button
                    onClick={() => toggleDropdown(item.name)}
                    className="flex items-center justify-between w-full px-4 py-3.5 text-gray-800 hover:text-[#072f25] hover:bg-gray-50 rounded-lg transition-all duration-200 font-bold text-[15px] border-l-4 border-transparent hover:border-amber-400 hover:pl-5"
                  >
                    {item.name}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 text-gray-400 ${openDropdown === item.name ? "rotate-180" : ""}`}
                    />
                  </button>

                  <div
                    className={`flex flex-col overflow-hidden transition-all duration-200 bg-amber-50/70 mx-2 rounded-lg border-l-4 border-amber-400 ${openDropdown === item.name ? "max-h-96 opacity-100 py-2 mt-1" : "max-h-0 opacity-0"}`}
                  >
                    {item.dropdownItems.map((sub) => (
                      <Link
                        key={sub.name}
                        href={sub.href}
                        className="px-5 py-2.5 text-gray-600 hover:text-[#072f25] hover:bg-white hover:pl-7 rounded-md transition-all duration-200 text-[14px] font-medium mx-2"
                        onClick={closeMobileMenu}
                      >
                        {sub.name}
                      </Link>
                    ))}
                  </div>
                </>
              ) : (
                <Link
                  href={item.href || "#"}
                  className="flex items-center w-full px-4 py-3.5 text-gray-800 hover:text-[#072f25] hover:bg-gray-50 rounded-lg transition-all duration-200 font-bold text-[15px] border-l-4 border-transparent hover:border-amber-400 hover:pl-5"
                  onClick={closeMobileMenu}
                >
                  {item.name}
                </Link>
              )}
            </div>
          ))}
        </div>

        {/* Mobile CTA */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
          <div className="flex items-center justify-center gap-2 mb-3 text-gray-600">
            <IoCallOutline className="text-[#072f25] text-lg" />
            <span className="text-sm">+1 518-907-4001</span>
          </div>
          <Link
            href="/menu"
            className="block w-full text-center bg-[#072f25] hover:bg-[#0a4a3a] text-white py-3 rounded-lg font-medium transition-colors duration-200"
            onClick={closeMobileMenu}
          >
            Order Now
          </Link>
        </div>
      </div>

      {/* Overlay */}
      <div
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isMobileMenuOpen
            ? "opacity-100 visible z-[9998]"
            : "opacity-0 invisible z-[-1]"
        }`}
        onClick={closeMobileMenu}
      ></div>
    </>
  );
};

export default Navbar;
