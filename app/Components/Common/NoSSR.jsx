"use client";
import { useState, useEffect } from 'react';

/**
 * NoSSR Component - Prevents server-side rendering hydration mismatches
 * 
 * This component ensures that its children are only rendered on the client-side,
 * preventing hydration errors that can occur when server and client HTML differ
 * due to browser extensions, dynamic content, or other client-specific modifications.
 * 
 * Usage:
 * <NoSSR fallback={<LoadingSpinner />}>
 *   <ComponentThatCausesHydrationIssues />
 * </NoSSR>
 */
const NoSSR = ({ children, fallback = null }) => {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  if (!isClient) {
    return fallback;
  }

  return children;
};

export default NoSSR;
