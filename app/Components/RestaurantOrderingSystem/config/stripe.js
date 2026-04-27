// Stripe Configuration
// Add your Stripe publishable key to your environment variables
// NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here

export const STRIPE_CONFIG = {
  // Use environment variable for Stripe publishable key
  publishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY,
  
  // Stripe Elements appearance options - Gulshan Cafe brand colors
  appearance: {
    theme: 'stripe',
    variables: {
      colorPrimary: '#f97316', // Orange-500
      colorBackground: '#ffffff',
      colorText: '#000000',
      colorDanger: '#ef4444',
      fontFamily: 'system-ui, -apple-system, sans-serif',
      spacingUnit: '4px',
      borderRadius: '8px',
    },
  },
};

// Validate Stripe configuration
export const isStripeConfigured = () => {
  return !!STRIPE_CONFIG.publishableKey && STRIPE_CONFIG.publishableKey.startsWith('pk_');
};
