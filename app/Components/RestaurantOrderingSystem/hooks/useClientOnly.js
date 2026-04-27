import { useState, useEffect } from 'react';

/**
 * Custom hook to handle client-side only rendering
 * Prevents hydration mismatches by ensuring component only renders on client
 */
export const useClientOnly = () => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  return isClient;
};

/**
 * Component wrapper that only renders children on client-side
 * Useful for preventing hydration mismatches
 */
export const ClientOnly = ({ children, fallback = null }) => {
  const isClient = useClientOnly();
  
  if (!isClient) {
    return fallback;
  }
  
  return children;
};
