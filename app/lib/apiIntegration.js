// Simple API integration for order submission

export const submitOrderToAPI = async (orderDetails, cart, orderType, paymentMethod, orderSource, additionalData) => {
  try {
    // Prepare order data based on order source
    const orderData = prepareOrderData(orderDetails, cart, orderType, paymentMethod, orderSource, additionalData);

    // Submit to API
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(orderData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.errors?.join(', ') || result.error || 'Failed to create order');
    }

    return result;
  } catch (error) {
    console.error('Error submitting order:', error);
    throw error;
  }
};

// Prepare order data based on order source
const prepareOrderData = (orderDetails, cart, orderType, paymentMethod, orderSource, additionalData) => {
  const baseOrderData = {
    orderType,
    orderSource,
    customer: {
      name: orderDetails.name,
      phone: orderDetails.phone,
      email: orderDetails.email,
    },
    items: cart.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      customizations: item.customizations || [],
    })),
    payment: {
      method: paymentMethod,
      subtotal: calculateSubtotal(cart),
      tax: calculateTax(cart),
      deliveryFee: orderType === 'delivery' ? 3.99 : 0,
      total: calculateTotal(cart, orderType),
    },
  };

  // Add source-specific data
  switch (orderSource) {
    case 'menu':
      return {
        ...baseOrderData,
        // Menu orders have minimal fields - no additional data needed
      };

    case 'catering':
      return {
        ...baseOrderData,
        tableNumber: orderDetails.tableNumber,
        billingAddress: orderDetails.billingAddress,
        shippingAddress: orderDetails.shippingAddress,
        shippingContact: {
          name: orderDetails.shippingName,
          phone: orderDetails.shippingPhone,
          email: orderDetails.shippingEmail,
        },
        sameAsBilling: orderDetails.sameAsBilling,
        deliveryDate: additionalData.deliveryDate,
        deliveryTime: additionalData.deliveryTime,
        pickupDate: additionalData.pickupDate,
        pickupTime: additionalData.pickupTime,
        specialInstructions: additionalData.specialInstructions,
      };

    case 'dine-in':
      return {
        ...baseOrderData,
        tableNumber: orderDetails.tableNumber,
        reservationTime: additionalData.reservationTime,
        guestCount: additionalData.guestCount,
        specialRequests: additionalData.specialRequests,
      };

    default:
      return baseOrderData;
  }
};

// Helper functions
const calculateSubtotal = (cart) => {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
};

const calculateTax = (cart) => {
  return calculateSubtotal(cart) * 0.08;
};

const calculateTotal = (cart, orderType) => {
  const subtotal = calculateSubtotal(cart);
  const tax = calculateTax(cart);
  const deliveryFee = orderType === 'delivery' ? (subtotal > 25 ? 0 : 5.0) : 0;
  return subtotal + tax + deliveryFee;
};

// Validation functions
export const validateOrderBySource = (orderDetails, orderSource, orderType, additionalData) => {
  const errors = [];

  // Common validations
  if (!orderDetails.name?.trim()) errors.push('Customer name is required');
  if (!orderDetails.phone?.trim()) errors.push('Customer phone is required');
  if (!orderDetails.email?.trim()) errors.push('Customer email is required');

  // Source-specific validations
  switch (orderSource) {
    case 'menu':
      // Menu orders require minimal information
      break;

    case 'catering':
      // Catering orders require full address and scheduling
      if (!orderDetails.billingAddress?.street?.trim())
        errors.push('Billing address is required');
      if (!orderDetails.billingAddress?.city?.trim())
        errors.push('Billing city is required');
      if (!orderDetails.billingAddress?.state?.trim())
        errors.push('Billing state is required');
      if (!orderDetails.billingAddress?.zipCode?.trim())
        errors.push('Billing ZIP code is required');

      if (orderType === 'delivery') {
        if (!additionalData.deliveryDate?.trim())
          errors.push('Delivery date is required');
        if (!additionalData.deliveryTime?.trim())
          errors.push('Delivery time is required');
      } else if (orderType === 'pickup') {
        if (!additionalData.pickupDate?.trim())
          errors.push('Pickup date is required');
        if (!additionalData.pickupTime?.trim())
          errors.push('Pickup time is required');
      }
      break;

    case 'dine-in':
      // Dine-in orders require table number
      if (!orderDetails.tableNumber?.trim())
        errors.push('Table number is required');
      break;
  }

  return errors;
};
