'use client';

import React from 'react';
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const StripeCardElement = ({ onCardChange }) => {
  const stripe = useStripe();
  const elements = useElements();

  const handleChange = (event) => {
    if (onCardChange) {
      onCardChange(event);
    }
  };

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#000000',
        fontWeight: '600',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        '::placeholder': {
          color: '#9CA3AF',
        },
        iconColor: '#6B7280',
      },
      invalid: {
        color: '#EF4444',
        iconColor: '#EF4444',
      },
    },
    hidePostalCode: true,
  };

  return (
    <div className="p-4 border border-gray-300 rounded-lg focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition bg-white">
      <CardElement
        options={cardElementOptions}
        onChange={handleChange}
      />
    </div>
  );
};

export default StripeCardElement;
