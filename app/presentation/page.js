'use client';

import React from 'react';
import { motion } from 'framer-motion';
import {
    ChefHat,
    ShoppingBag,
    Calendar,
    Users,
    BarChart3,
    Smartphone,
    Globe,
    ShieldCheck,
    Zap,
    ArrowRight,
    LayoutDashboard,
    UtensilsCrossed,
    CreditCard,
    Truck
} from 'lucide-react';
import Link from 'next/link';

// Animation Variants
const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
};

const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.2
        }
    }
};

const scaleUp = {
    hidden: { scale: 0.8, opacity: 0 },
    visible: { scale: 1, opacity: 1, transition: { duration: 0.5 } }
};

export default function PresentationPage() {
    return (
        <div className="min-h-screen bg-[#0a0a0a] text-white font-sans selection:bg-[#ff9924] selection:text-black">

            {/* Navigation / Header */}
            <nav className="fixed top-0 w-full z-50 bg-[#0a0a0a]/80 backdrop-blur-md border-b border-white/10">
                <div className="container mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-[#ff9924] to-[#ff6b00] rounded-xl flex items-center justify-center">
                            <span className="text-white font-bold text-xl">G</span>
                        </div>
                        <span className="text-xl font-bold font-barlow tracking-wide">GULSHAN DIGITAL</span>
                    </div>
                    <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-400">
                        <a href="#overview" className="hover:text-[#ff9924] transition-colors">Overview</a>
                        <a href="#customer-app" className="hover:text-[#ff9924] transition-colors">Customer App</a>
                        <a href="#admin-dashboard" className="hover:text-[#ff9924] transition-colors">Admin Dashboard</a>
                        <a href="#technology" className="hover:text-[#ff9924] transition-colors">Technology</a>
                    </div>
                    <Link href="/" className="px-6 py-2 bg-white text-black rounded-full font-bold text-sm hover:bg-[#ff9924] hover:text-white transition-all duration-300">
                        View Live Site
                    </Link>
                </div>
            </nav>

            {/* Hero Section */}
            <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#ff9924]/20 via-[#0a0a0a] to-[#0a0a0a] -z-10" />

                <div className="container mx-auto px-6">
                    <motion.div
                        initial="hidden"
                        animate="visible"
                        variants={staggerContainer}
                        className="max-w-4xl mx-auto text-center"
                    >
                        <motion.div variants={fadeIn} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                            <span className="w-2 h-2 rounded-full bg-[#ff9924] animate-pulse" />
                            <span className="text-sm font-medium text-gray-300">Next-Gen Restaurant Ecosystem</span>
                        </motion.div>

                        <motion.h1 variants={fadeIn} className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8 leading-tight font-barlow">
                            Transforming Dining with <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#ff9924] to-[#ff4d00]">
                                Digital Excellence
                            </span>
                        </motion.h1>

                        <motion.p variants={fadeIn} className="text-xl text-gray-400 mb-12 max-w-2xl mx-auto leading-relaxed">
                            A comprehensive platform uniting seamless customer experiences with powerful operational control. Built for speed, scale, and satisfaction.
                        </motion.p>

                        <motion.div variants={fadeIn} className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <a href="#customer-app" className="w-full sm:w-auto px-8 py-4 bg-[#ff9924] hover:bg-[#ff7b00] text-white rounded-xl font-bold text-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2">
                                Explore Features <ArrowRight size={20} />
                            </a>
                            <a href="#technology" className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl font-bold text-lg transition-all backdrop-blur-sm">
                                Tech Specs
                            </a>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Floating UI Elements (Decorative) */}
                <motion.div
                    initial={{ opacity: 0, x: -100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5, duration: 1 }}
                    className="absolute top-1/3 left-10 hidden xl:block p-4 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-2xl w-64"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center text-green-500"><ShoppingBag size={20} /></div>
                        <div>
                            <p className="text-sm font-bold">New Order</p>
                            <p className="text-xs text-gray-400">Just now</p>
                        </div>
                    </div>
                    <div className="space-y-2">
                        <div className="h-2 w-3/4 bg-white/10 rounded-full" />
                        <div className="h-2 w-1/2 bg-white/10 rounded-full" />
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 100 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7, duration: 1 }}
                    className="absolute bottom-1/4 right-10 hidden xl:block p-4 bg-[#1a1a1a] border border-white/10 rounded-2xl shadow-2xl w-64"
                >
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-10 h-10 bg-[#ff9924]/20 rounded-full flex items-center justify-center text-[#ff9924]"><BarChart3 size={20} /></div>
                        <div>
                            <p className="text-sm font-bold">Revenue Growth</p>
                            <p className="text-xs text-gray-400">+24% this week</p>
                        </div>
                    </div>
                    <div className="flex items-end gap-1 h-12 mt-2">
                        {[40, 70, 45, 90, 60, 80].map((h, i) => (
                            <div key={i} className="flex-1 bg-[#ff9924]" style={{ height: `${h}%`, opacity: 0.5 + (i * 0.1) }} />
                        ))}
                    </div>
                </motion.div>
            </section>

            {/* Overview Section */}
            <section id="overview" className="py-24 bg-[#050505]">
                <div className="container mx-auto px-6">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl md:text-5xl font-bold mb-4 font-barlow">The Dual-Core Architecture</h2>
                        <p className="text-gray-400 max-w-2xl mx-auto">
                            Two powerful applications working in perfect sync. The Customer Frontend handles the experience, while the Admin Dashboard powers the operations.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-2 gap-12 max-w-5xl mx-auto">
                        {/* Customer App Card */}
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="group relative p-8 rounded-3xl bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] border border-white/5 overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <Globe size={120} />
                            </div>
                            <div className="w-14 h-14 bg-blue-500/20 rounded-2xl flex items-center justify-center text-blue-500 mb-6">
                                <Smartphone size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Customer Frontend</h3>
                            <ul className="space-y-3 text-gray-400 mb-8">
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-blue-500" /> Immersive Menu Browsing</li>
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-blue-500" /> Real-time Order Tracking</li>
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-blue-500" /> Table Reservations</li>
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-blue-500" /> Secure Payments (Stripe)</li>
                            </ul>
                            <Link href="/" className="inline-flex items-center text-blue-400 font-bold hover:text-blue-300">
                                View Frontend <ArrowRight size={16} className="ml-2" />
                            </Link>
                        </motion.div>

                        {/* Admin Dashboard Card */}
                        <motion.div
                            whileHover={{ y: -10 }}
                            className="group relative p-8 rounded-3xl bg-gradient-to-b from-[#1a1a1a] to-[#0a0a0a] border border-white/5 overflow-hidden"
                        >
                            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                                <LayoutDashboard size={120} />
                            </div>
                            <div className="w-14 h-14 bg-[#ff9924]/20 rounded-2xl flex items-center justify-center text-[#ff9924] mb-6">
                                <BarChart3 size={28} />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Admin Dashboard</h3>
                            <ul className="space-y-3 text-gray-400 mb-8">
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-[#ff9924]" /> Live Order Management</li>
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-[#ff9924]" /> Menu & Price Control</li>
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-[#ff9924]" /> Sales Analytics</li>
                                <li className="flex items-center gap-2"><ArrowRight size={16} className="text-[#ff9924]" /> Catering Requests</li>
                            </ul>
                            <div className="inline-flex items-center text-[#ff9924] font-bold">
                                Powerful Controls
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Features Grid */}
            <section id="customer-app" className="py-24 bg-[#0a0a0a] relative">
                <div className="container mx-auto px-6">
                    <div className="mb-16">
                        <span className="text-[#ff9924] font-bold tracking-wider uppercase text-sm">Features</span>
                        <h2 className="text-4xl md:text-5xl font-bold mt-2 font-barlow">Built for Modern Dining</h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            {
                                icon: <UtensilsCrossed />,
                                title: "Smart Menu",
                                desc: "Dynamic menu with category filtering, search, and dietary tags. Beautifully presented with high-res imagery."
                            },
                            {
                                icon: <Truck />,
                                title: "Flexible Ordering",
                                desc: "Support for Delivery, Pickup, and Dine-in orders. Automatic address validation and delivery fee calculation."
                            },
                            {
                                icon: <Calendar />,
                                title: "Reservations",
                                desc: "Integrated table booking system allowing customers to schedule their visits in advance."
                            },
                            {
                                icon: <ChefHat />,
                                title: "Catering",
                                desc: "Dedicated catering request flow for large events, weddings, and parties with custom menu selection."
                            },
                            {
                                icon: <CreditCard />,
                                title: "Secure Payments",
                                desc: "Full Stripe integration for secure credit card processing, plus support for Cash on Delivery."
                            },
                            {
                                icon: <Globe />,
                                title: "Order Tracking",
                                desc: "Real-time status updates keep customers informed from 'Kitchen' to 'Out for Delivery'."
                            }
                        ].map((feature, idx) => (
                            <motion.div
                                key={idx}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeIn}
                                transition={{ delay: idx * 0.1 }}
                                className="p-8 rounded-2xl bg-[#111] border border-white/5 hover:border-[#ff9924]/50 transition-colors group"
                            >
                                <div className="w-12 h-12 bg-[#222] rounded-lg flex items-center justify-center text-gray-400 group-hover:text-[#ff9924] group-hover:bg-[#ff9924]/10 transition-all mb-6">
                                    {feature.icon}
                                </div>
                                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                                <p className="text-gray-400 text-sm leading-relaxed">{feature.desc}</p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Admin Showcase Section */}
            <section id="admin-dashboard" className="py-24 bg-[#050505]">
                <div className="container mx-auto px-6">
                    <div className="flex flex-col lg:flex-row items-center gap-16">
                        <div className="lg:w-1/2">
                            <span className="text-blue-500 font-bold tracking-wider uppercase text-sm">Operations</span>
                            <h2 className="text-4xl md:text-5xl font-bold mt-2 mb-6 font-barlow">Complete Control Center</h2>
                            <p className="text-gray-400 text-lg mb-8 leading-relaxed">
                                The dashboard provides a bird&apos;s-eye view of your entire restaurant operation. Manage orders as they come in, update your menu instantly, and track your business growth.
                            </p>

                            <div className="space-y-6">
                                {[
                                    { title: "Real-time Notifications", desc: "Instant alerts for new orders and messages." },
                                    { title: "Menu Management", desc: "Add items, update prices, and toggle availability." },
                                    { title: "Order Workflow", desc: "Simple status updates: Pending → Cooking → Ready." }
                                ].map((item, i) => (
                                    <div key={i} className="flex gap-4">
                                        <div className="w-12 h-12 shrink-0 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500 font-bold">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <h4 className="text-lg font-bold mb-1">{item.title}</h4>
                                            <p className="text-gray-500 text-sm">{item.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="lg:w-1/2 relative">
                            <div className="absolute inset-0 bg-blue-500/20 blur-3xl rounded-full opacity-20" />
                            <div className="relative bg-[#111] border border-white/10 rounded-xl p-6 shadow-2xl">
                                {/* Mock Dashboard UI */}
                                <div className="flex items-center justify-between mb-8 border-b border-white/10 pb-4">
                                    <div className="font-bold text-lg">Dashboard</div>
                                    <div className="flex gap-2">
                                        <div className="w-3 h-3 rounded-full bg-red-500" />
                                        <div className="w-3 h-3 rounded-full bg-yellow-500" />
                                        <div className="w-3 h-3 rounded-full bg-green-500" />
                                    </div>
                                </div>
                                <div className="grid grid-cols-2 gap-4 mb-6">
                                    <div className="bg-[#222] p-4 rounded-lg">
                                        <div className="text-gray-400 text-xs mb-1">Total Orders</div>
                                        <div className="text-2xl font-bold">1,284</div>
                                    </div>
                                    <div className="bg-[#222] p-4 rounded-lg">
                                        <div className="text-gray-400 text-xs mb-1">Revenue</div>
                                        <div className="text-2xl font-bold text-green-500">$42,500</div>
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    {[1, 2, 3].map((_, i) => (
                                        <div key={i} className="flex items-center justify-between p-3 bg-[#222] rounded-lg">
                                            <div className="flex items-center gap-3">
                                                <div className="w-8 h-8 rounded bg-gray-700" />
                                                <div>
                                                    <div className="w-24 h-2 bg-gray-600 rounded mb-1" />
                                                    <div className="w-16 h-2 bg-gray-700 rounded" />
                                                </div>
                                            </div>
                                            <div className="w-16 h-6 bg-blue-500/20 rounded-full" />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Technology Section */}
            <section id="technology" className="py-24 bg-[#0a0a0a]">
                <div className="container mx-auto px-6 text-center">
                    <h2 className="text-3xl md:text-4xl font-bold mb-16 font-barlow">Powered by Modern Tech</h2>

                    <div className="flex flex-wrap justify-center gap-8 md:gap-16">
                        {[
                            { name: "Next.js 15", icon: "⚡" },
                            { name: "React 19", icon: "⚛️" },
                            { name: "Tailwind CSS", icon: "🎨" },
                            { name: "Stripe", icon: "💳" },
                            { name: "Framer Motion", icon: "🎬" },
                            { name: "Node.js", icon: "🟢" }
                        ].map((tech, idx) => (
                            <motion.div
                                key={idx}
                                whileHover={{ scale: 1.1 }}
                                className="flex flex-col items-center gap-3"
                            >
                                <div className="w-20 h-20 rounded-2xl bg-[#151515] border border-white/5 flex items-center justify-center text-4xl shadow-lg">
                                    {tech.icon}
                                </div>
                                <span className="font-medium text-gray-400">{tech.name}</span>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-32 bg-gradient-to-br from-[#ff9924] to-[#ff6b00] text-black text-center">
                <div className="container mx-auto px-6">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        className="max-w-3xl mx-auto"
                    >
                        <h2 className="text-4xl md:text-6xl font-extrabold mb-8 font-barlow text-white">Ready to Modernize?</h2>
                        <p className="text-xl text-white/90 mb-10 font-medium">
                            Join the revolution of digital dining. Experience the platform today.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href="/" className="px-10 py-4 bg-white text-[#ff6b00] rounded-full font-bold text-lg hover:bg-gray-100 transition-colors shadow-xl">
                                Launch Customer App
                            </Link>
                            <button className="px-10 py-4 bg-black/20 text-white border-2 border-white/30 rounded-full font-bold text-lg hover:bg-black/30 transition-colors">
                                Contact Sales
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-[#050505] py-12 border-t border-white/5 text-center text-gray-500 text-sm">
                <div className="container mx-auto px-6">
                    <p>© {new Date().getFullYear()} Gulshan Digital Ecosystem. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
