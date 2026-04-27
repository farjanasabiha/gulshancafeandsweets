"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FaHome, FaConciergeBell } from "react-icons/fa";
import { MdRestaurantMenu, MdOutlineTableRestaurant } from "react-icons/md";

const MobileBottomNav = () => {
  const pathname = usePathname();

  const navItems = [
    {
      name: "Home",
      href: "/",
      icon: FaHome,
    },
    {
      name: "Menu",
      href: "/menu",
      icon: MdRestaurantMenu,
    },
    {
      name: "Dine-in",
      href: "/dine-in",
      icon: MdOutlineTableRestaurant,
    },
    {
      name: "Catering",
      href: "/catering",
      icon: FaConciergeBell,
    },
  ];

  const isActive = (href) => {
    if (href === "/") {
      return pathname === "/";
    }
    return pathname === href || pathname.startsWith(href + "/");
  };

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] z-[1100] safe-area-bottom">
      <div className="flex items-center justify-around px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 px-3 py-2 rounded-xl active:bg-gray-100 transition-colors duration-150 ${active ? "text-orange-500" : "text-gray-500"}`}
            >
              <Icon size={22} />
              <span className="text-[10px] font-medium tracking-wide">
                {item.name}
              </span>
            </Link>
          );
        })}
      </div>
      {/* Safe area padding for notched devices */}
      <div className="h-safe-area-inset-bottom bg-white" />
    </nav>
  );
};

export default MobileBottomNav;
