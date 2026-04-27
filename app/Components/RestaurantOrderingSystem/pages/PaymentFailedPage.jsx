'use client';

import React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { XCircle, AlertCircle, ArrowLeft, RefreshCcw, Home } from 'lucide-react';

const PaymentFailedPage = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const error = searchParams.get('error');
    const message = searchParams.get('message');

    const handleRetry = () => {
        router.push('/checkout');
    };

    const handleBackToHome = () => {
        router.push('/');
    };

    const handleContactSupport = () => {
        // Navigate to contact or open email
        window.location.href = 'mailto:support@gulshancafe.com?subject=Payment Failed - Need Help';
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-red-50 via-white to-orange-50">
            <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                {/* Error Animation */}
                <div className="text-center mb-12">
                    <div className="relative inline-block mb-6">
                        <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-orange-400 rounded-full blur-2xl opacity-30 animate-pulse"></div>
                        <div className="relative bg-gradient-to-br from-red-500 to-orange-500 w-24 h-24 sm:w-28 sm:h-28 rounded-full flex items-center justify-center shadow-xl">
                            <XCircle className="text-white" size={56} strokeWidth={2.5} />
                        </div>
                    </div>
                    
                    <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 mb-4">
                        Payment Failed
                    </h1>
                    <p className="text-lg sm:text-xl text-gray-600 mb-2">
                        We couldn't process your payment
                    </p>
                    <p className="text-sm text-gray-500">
                        Don't worry, you haven't been charged
                    </p>
                </div>

                {/* Error Details Card */}
                <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 mb-8 border-2 border-red-100">
                    <div className="flex items-start gap-3 mb-6">
                        <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center flex-shrink-0">
                            <AlertCircle className="text-red-600" size={20} />
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-bold text-gray-900 mb-2">What went wrong?</h2>
                            <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg">
                                <p className="text-sm font-semibold text-red-800 mb-1">
                                    {message || error || 'Payment could not be completed'}
                                </p>
                                <p className="text-xs text-red-700">
                                    This could be due to insufficient funds, incorrect card details, or your bank declining the transaction.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Suggestions */}
                    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border border-orange-100">
                        <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                            <span className="text-orange-600">💡</span>
                            Try these solutions:
                        </h3>
                        <ul className="space-y-2 text-sm text-gray-700">
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">•</span>
                                <span>Double-check your card number, expiry date, and CVV</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">•</span>
                                <span>Ensure you have sufficient funds in your account</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">•</span>
                                <span>Try using a different card or payment method</span>
                            </li>
                            <li className="flex items-start gap-2">
                                <span className="text-orange-500 mt-0.5">•</span>
                                <span>Contact your bank if the issue persists</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-3">
                    <button
                        onClick={handleRetry}
                        className="w-full bg-gradient-to-r from-orange-500 to-red-500 text-white px-6 py-4 rounded-xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg hover:shadow-xl transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
                    >
                        <RefreshCcw size={20} />
                        Try Again
                    </button>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <button
                            onClick={handleBackToHome}
                            className="flex-1 bg-white border-2 border-gray-300 hover:border-gray-400 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-md flex items-center justify-center gap-2"
                        >
                            <Home size={20} />
                            Back to Home
                        </button>
                        <button
                            onClick={handleContactSupport}
                            className="flex-1 bg-white border-2 border-orange-300 hover:border-orange-400 text-orange-700 px-6 py-3 rounded-xl font-semibold transition-all hover:shadow-md flex items-center justify-center gap-2"
                        >
                            <AlertCircle size={20} />
                            Contact Support
                        </button>
                    </div>
                </div>

                {/* Help Text */}
                <div className="text-center mt-12 p-6 bg-white rounded-xl shadow-sm border border-gray-100">
                    <p className="text-sm text-gray-600 mb-2">
                        <span className="font-semibold text-gray-900">Need help?</span> Our support team is here for you
                    </p>
                    <p className="text-xs text-gray-500">
                        📧 info@gulshancafeny.com | 📞 +1 518-907-4001
                    </p>
                </div>

                {/* Security Note */}
                <div className="text-center mt-6">
                    <p className="text-xs text-gray-500">
                        🔒 Your card information is secure. We use Stripe for encrypted payment processing.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default PaymentFailedPage;
