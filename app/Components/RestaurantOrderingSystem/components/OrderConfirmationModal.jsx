import React from 'react';
import { CheckCircle, X, Copy } from 'lucide-react';
import Link from 'next/link';

const OrderConfirmationModal = ({ isOpen, onClose, orderData }) => {
    if (!isOpen) return null;

    const generateOrderId = () => {
        const timestamp = Date.now().toString(36);
        const random = Math.random().toString(36).substr(2, 5);
        return `ORD-${timestamp}-${random}`.toUpperCase();
    };

    const orderId = generateOrderId();

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-[9999] p-4" onClick={onClose}>
            <div
                className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl max-w-md w-full mx-4 transform transition-all duration-300 ease-out"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Hide scrollbar for webkit browsers */}
                <style jsx>{`
                    div::-webkit-scrollbar {
                        display: none;
                    }
                `}</style>

                {/* Header */}
                <div className="text-center p-8 pb-4">
                    <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
                        <CheckCircle className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">Order Confirmed!</h2>
                    <p className="text-gray-600">Thank you for your order</p>
                </div>

                {/* Order ID Section */}
                <div className="px-8 pb-6">
                    <div className="bg-gray-50/80 rounded-xl p-6 text-center">
                        <h3 className="text-sm font-medium text-gray-700 mb-3">Order Tracking Number</h3>
                        <div className="flex items-center justify-center gap-3">
                            <p className="text-xl font-bold text-gray-900 font-mono tracking-wider">
                                {orderId}
                            </p>
                            <button
                                onClick={() => copyToClipboard(orderId)}
                                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-lg transition-colors"
                                title="Copy Order ID"
                            >
                                <Copy className="w-4 h-4" />
                            </button>
                        </div>
                        <p className="text-xs text-gray-500 mt-2">Save this number for tracking</p>
                    </div>
                </div>

                {/* Action Button */}
                <div className="px-8 pb-8">
                    <Link href={"/menu"}>

                        <button
                            onClick={onClose}
                            className="w-full bg-red-600 cursor-pointer hover:bg-red-700 text-white py-3 px-6 rounded-xl font-medium transition-colors duration-200"
                        >
                            Continue Shopping
                        </button>
                    </Link>
                </div>

                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
};

export default OrderConfirmationModal;
