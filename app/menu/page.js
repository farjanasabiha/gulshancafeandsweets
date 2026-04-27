"use client";
import { Suspense, useState, useEffect } from "react";
import Navbar from "../Components/Common/Navbar";
import MenuPage from "../Components/RestaurantOrderingSystem/pages/MenuPage";
import Footer from "../Components/Common/Footer";
import MobileBottomNav from "../Components/Common/MobileBottomNav";
import { Clock } from "lucide-react";

export default function Menu() {
    const [isStoreOpen, setIsStoreOpen] = useState(false);
    const [loading, setLoading] = useState(true);
    const [timeLeft, setTimeLeft] = useState("");

    useEffect(() => {
        const checkTime = () => {
            const now = new Date();
            // Get current time in New York (EST/EDT)
            const nyTimeStr = now.toLocaleTimeString('en-US', {
                timeZone: 'America/New_York',
                hour12: false,
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit'
            });

            const [hours, minutes, seconds] = nyTimeStr.split(':').map(Number);

            // Check if it's 11 AM or later (11:00 - 23:59)
            if (hours >= 11) {
                setIsStoreOpen(true);
                setTimeLeft("");
            } else {
                setIsStoreOpen(false);

                // Calculate time left until 11:00 AM
                const targetSeconds = 11 * 3600; // 11 AM in seconds
                const currentSeconds = hours * 3600 + minutes * 60 + seconds;
                let diffSeconds = targetSeconds - currentSeconds;

                if (diffSeconds < 0) {
                    // Should not happen given the if check, but just in case
                    diffSeconds = 0;
                }

                const h = Math.floor(diffSeconds / 3600);
                const m = Math.floor((diffSeconds % 3600) / 60);
                const s = diffSeconds % 60;

                setTimeLeft(`${h}h ${m}m ${s}s`);
            }
            setLoading(false);
        };

        checkTime();
        // Update every second
        const interval = setInterval(checkTime, 1000);

        return () => clearInterval(interval);
    }, []);

    if (loading) {
        return (
            <div className="pb-20 lg:pb-0">
                <Navbar />
                <div className="min-h-[60vh] flex items-center justify-center">
                    <div className="animate-pulse text-gray-600">Loading...</div>
                </div>
                <Footer />
                <MobileBottomNav />
            </div>
        );
    }

    if (!isStoreOpen) {
        return (
            <div className="pb-20 lg:pb-0">
                <Navbar />
                <div className="min-h-[60vh] flex flex-col items-center justify-center px-4 text-center bg-gray-50/50">
                    <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-lg max-w-md w-full">
                        <div className="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Clock className="w-8 h-8 text-orange-500" />
                        </div>
                        <h1 className="text-2xl font-bold text-gray-900 mb-3">Please check back soon! Our online orders open at 11:00 AM. Thank you for choosing our service.</h1>
                        <div className="text-3xl font-mono font-bold text-orange-600 mb-4 bg-orange-50 py-3 px-6 rounded-lg inline-block border border-orange-100">
                            {timeLeft}
                        </div>
                        <p className="text-gray-600 mb-6 leading-relaxed">
                            Our online orders open at <span className="font-bold text-orange-600">11:00 AM</span>.
                        </p>
                    </div>
                </div>
                <Footer />
                <MobileBottomNav />
            </div>
        );
    }

    return (
        <div className="pb-20 lg:pb-0">
            <Navbar />
            <Suspense fallback={<div className="min-h-[300px] flex items-center justify-center text-gray-600">Loading menu...</div>}>
                <MenuPage />
            </Suspense>
            <Footer />
            <MobileBottomNav />
        </div>
    );
}
