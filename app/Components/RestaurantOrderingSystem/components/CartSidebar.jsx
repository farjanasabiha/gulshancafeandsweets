"use client";

import React, { useEffect, useState } from 'react';
import { slide as BurgerMenu } from 'react-burger-menu';
import { ShoppingCart, Plus, Minus, Trash2, X, Home, Menu as MenuIcon } from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useRestaurantStore } from '../store/restaurantStore';

const CartSidebar = () => {
    const router = useRouter();
    const pathname = usePathname();
    const [isMobile, setIsMobile] = useState(false);
    const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

    const {
        cart,
        sidebarOpen,
        setSidebarOpen,
        updateQuantity,
        getTotalItems,
        getTotalPrice
    } = useRestaurantStore();

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (!isMobile) {
            setMobileSheetOpen(false);
            return;
        }
        setMobileSheetOpen(sidebarOpen);
    }, [isMobile, sidebarOpen]);

    const removeItem = (itemId) => {
        updateQuantity(itemId, 0);
    };

    const handleCheckout = () => {
        setSidebarOpen(false);
        // Route to dine-in checkout if on dine-in page, otherwise regular checkout
        if (pathname === '/dine-in') {
            router.push('/dine-in-checkout');
        } else if (pathname === '/catering') {
            try {
                window.dispatchEvent(new CustomEvent('catering-continue'));
            } catch { }
            router.push('/catering?step=2');
        } else {
            router.push('/checkout');
        }
    };

    const totalItems = getTotalItems();
    const totalPrice = getTotalPrice();

    const handleHomeNavigation = () => {
        if (pathname !== '/') {
            router.push('/');
        }
    };

    const handleMenuNavigation = () => {
        if (pathname !== '/menu') {
            router.push('/menu');
        }
    };

    const CartHeader = ({ className = '' }) => (
        <div className={`bg-gradient-to-r from-orange-500 to-red-500 text-white p-6 relative ${className}`}>
            <div className="flex p-4 items-center justify-between">
                <div className="flex items-center space-x-3">
                    <div className="bg-white/20 p-2 rounded-full">
                        <ShoppingCart size={24} />
                    </div>
                    <div>
                        <h2 className="text-xl font-bold">Your Order</h2>
                        <p className="text-orange-100 text-sm">
                            {totalItems} {totalItems === 1 ? 'item' : 'items'}
                        </p>
                    </div>
                </div>
                <button
                    onClick={() => setSidebarOpen(false)}
                    className="p-2 hover:bg-white/20 rounded-full transition-colors cursor-pointer"
                >
                    <X size={24} />
                </button>
            </div>
        </div>
    );

    const CartItemsSection = ({ containerClass = '' }) => (
        <div className={containerClass}>
            {cart.length === 0 ? (
                <div className="text-center text-gray-500 mt-12 px-6">
                    <div className="bg-gray-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
                        <ShoppingCart size={32} className="opacity-50" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">Your cart is empty</h3>
                    <p className="text-sm text-gray-400">Add some delicious items to get started!</p>
                </div>
            ) : (
                <div className="p-4 space-y-4">
                    {cart.map((item, index) => (
                        <div
                            key={item.id}
                            className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 transform hover:scale-[1.02]"
                            style={{
                                animationDelay: `${index * 0.1}s`,
                                animation: 'slideInRight 0.3s ease-out forwards'
                            }}
                        >
                            <div className="flex items-start space-x-4">
                                <div className="relative">
                                    <img
                                        className="rounded-xl h-16 w-20 object-cover shadow-sm"
                                        src={item.image}
                                        alt={item.name}
                                    />
                                    <div className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center">
                                        {item.quantity}
                                    </div>
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-gray-800 text-sm mb-1 line-clamp-2">
                                        {item.name}
                                    </h3>
                                    <p className="text-orange-600 font-bold text-sm mb-2">
                                        ${item.price.toFixed(2)} each
                                    </p>
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                                className="bg-gray-100 hover:bg-gray-200 p-1.5 rounded-full transition-colors cursor-pointer"
                                            >
                                                <Minus size={12} className="text-gray-600" />
                                            </button>
                                            <span className="font-semibold w-8 text-orange-600 text-center text-sm">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                                className="bg-orange-500 hover:bg-orange-600 text-white p-1.5 rounded-full transition-colors cursor-pointer"
                                            >
                                                <Plus size={12} />
                                            </button>
                                        </div>
                                        <button
                                            onClick={() => removeItem(item.id)}
                                            className="text-red-400 hover:text-red-600 p-1 transition-colors cursor-pointer"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );

    const CartFooter = ({ className = '' }) => {
        if (cart.length === 0) return null;
        return (
            <div className={`bg-white  p-6 md:mr-5 mb-10 md:mb-2 ${className}`}>
                <div className="bg-gradient-to-r from-orange-50 to-red-50 p-4 mb-4">
                    <div className="flex justify-between items-center text-gray-800 mb-2">
                        <span className="font-semibold">Subtotal</span>
                        <span className="text-orange-600 font-bold text-lg">
                            ${totalPrice.toFixed(2)}
                        </span>
                    </div>
                    <div className="flex justify-between items-center text-sm text-gray-500">
                        <span>Total items: {totalItems}</span>
                        <span>Tax included</span>
                    </div>
                </div>

                <div className="flex justify-center">
                    <button
                        onClick={handleCheckout}
                        className=" mb-8 w-90 bg-gradient-to-r from-orange-500 to-red-500 text-white  p-3 rounded-lg  font-semibold hover:shadow-lg transform hover:scale-102 transition-all duration-200 cursor-pointer relative overflow-hidden"
                    >
                        <span className="relative z-10 flex items-center justify-center space-x-2">
                            <ShoppingCart size={20} />
                            <span>{pathname === '/catering' ? 'Continue' : 'Proceed to Checkout'}</span>
                        </span>
                        <div className="absolute inset-0 bg-gradient-to-r from-orange-600 to-red-600 opacity-0 hover:opacity-100 transition-opacity duration-200"></div>
                    </button>
                </div>
            </div>
        );
    };

    return (
        <>
            <BurgerMenu
                isOpen={!isMobile && sidebarOpen}
                onStateChange={(state) => {
                    console.log('Menu state change:', state);
                    setSidebarOpen(state.isOpen);
                }}
                right
                width={380}
                customBurgerIcon={false}
                customCrossIcon={false}
                disableAutoFocus={false}
                disableCloseOnEsc={false}
                closeOnOverlayClick={true}
                styles={{
                    bmMenuWrap: {
                        position: 'fixed',
                        height: '100vh',
                        width: '100vw',
                        top: 0,
                        right: 0,
                        left: 0,
                        bottom: 0,
                        zIndex: 1000
                    },
                    bmMenu: {
                        background: 'linear-gradient(135deg, #fff 0%, #fef7f0 100%)',
                        padding: '0',
                        fontSize: '1.15em',
                        boxShadow: '-5px 0 25px rgba(0,0,0,0.15)',
                        borderLeft: '1px solid rgba(251, 146, 60, 0.1)',
                        height: '100vh',
                        width: '400px',
                        position: 'absolute',
                        right: 0,
                        top: 0
                    },
                    bmMorphShape: {
                        fill: '#373a47'
                    },
                    bmItemList: {
                        color: '#b8b7ad',
                        padding: '0',
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column'
                    },
                    bmItem: {
                        display: 'block',
                        padding: '0'
                    },
                    bmOverlay: {
                        background: 'rgba(0, 0, 0, 0.5)',
                        backdropFilter: 'blur(6px)',
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        width: '100vw',
                        height: '100vh',
                        zIndex: 999
                    }
                }}
            >
                <CartHeader />
                <CartItemsSection containerClass="flex-1 overflow-y-auto" />
                <CartFooter />
            </BurgerMenu>

            {isMobile && (
                <>
                    <nav className="lg:hidden fixed bottom-0 left-0 right-0 bg-white/95 border-t border-orange-100 shadow-2xl z-[1100]">
                        <div className="flex items-center justify-around px-6 py-3 text-xs font-semibold uppercase tracking-wide text-gray-500">
                            <button
                                type="button"
                                onClick={handleHomeNavigation}
                                className={`flex flex-col items-center gap-1 transition-colors ${pathname === '/' ? 'text-orange-600' : 'text-gray-500'}`}
                            >
                                <Home size={22} />
                                <span>Home</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => setSidebarOpen(true)}
                                className="relative flex flex-col items-center gap-1 text-gray-800"
                            >
                                {totalItems > 0 && (
                                    <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[10px] font-bold rounded-full px-1.5">
                                        {totalItems > 99 ? '99+' : totalItems}
                                    </span>
                                )}
                                <ShoppingCart size={24} />
                                <span>Cart</span>
                            </button>

                            <button
                                type="button"
                                onClick={handleMenuNavigation}
                                className={`flex flex-col items-center gap-1 transition-colors ${pathname === '/menu' ? 'text-orange-600' : 'text-gray-500'}`}
                            >
                                <MenuIcon size={22} />
                                <span>Menu</span>
                            </button>
                        </div>
                    </nav>

                    <div className={`fixed inset-0 z-[1150] transition-all duration-300 ${mobileSheetOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}>
                        <div
                            className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${mobileSheetOpen ? 'opacity-100' : 'opacity-0'}`}
                            onClick={() => setSidebarOpen(false)}
                        ></div>

                        <div
                            className={`absolute bottom-0 left-0 right-0 transform transition-transform duration-300 ease-out ${mobileSheetOpen ? 'translate-y-0' : 'translate-y-full'}`}
                        >
                            <div className="bg-white rounded-t-3xl shadow-2xl border border-orange-50 overflow-hidden">
                                <CartHeader className="rounded-t-3xl" />
                                <CartItemsSection containerClass="max-h-[55vh] overflow-y-auto" />
                                <CartFooter className="mb-0" />
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
};
export default CartSidebar;
