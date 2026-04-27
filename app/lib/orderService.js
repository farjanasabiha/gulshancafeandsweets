// Order Service for handling API calls

class OrderService {
  static baseURL = '/api/orders';

  // Create a new order
  static async createOrder(orderData) {
    try {
      const response = await fetch(this.baseURL, {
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
      console.error('Error creating order:', error);
      throw error;
    }
  }

  // Get orders with filters
  static async getOrders(filters = {}) {
    try {
      const params = new URLSearchParams();

      if (filters.source) params.append('source', filters.source);
      if (filters.status) params.append('status', filters.status);
      if (filters.page) params.append('page', filters.page.toString());
      if (filters.limit) params.append('limit', filters.limit.toString());

      const response = await fetch(`${this.baseURL}?${params.toString()}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch orders');
      }

      return result;
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  }

  // Update order status
  static async updateOrderStatus(orderId, status) {
    try {
      const response = await fetch(`${this.baseURL}/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to update order status');
      }

      return result;
    } catch (error) {
      console.error('Error updating order status:', error);
      throw error;
    }
  }

  // Prepare order data based on order source
  static prepareOrderData(orderDetails, cart, orderType, paymentMethod, orderSource, additionalData = {}) {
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
        subtotal: this.calculateSubtotal(cart),
        tax: this.calculateTax(cart),
        deliveryFee: orderType === 'delivery' ? 3.99 : 0,
        total: this.calculateTotal(cart, orderType),
      },
    };

    // Add source-specific data
    switch (orderSource) {
      case 'menu':
        return {
          ...baseOrderData,
          // Menu orders have minimal fields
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
  }

  // Calculate subtotal
  static calculateSubtotal(cart) {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  // Calculate tax (8%)
  static calculateTax(cart) {
    return this.calculateSubtotal(cart) * 0.08;
  }

  // Calculate total
  static calculateTotal(cart, orderType) {
    const subtotal = this.calculateSubtotal(cart);
    const tax = this.calculateTax(cart);
    const deliveryFee = orderType === 'delivery' ? (subtotal > 25 ? 0 : 5.0) : 0;
    return subtotal + tax + deliveryFee;
  }

  // Get required fields based on order source
  static getRequiredFields(orderSource, orderType) {
    const commonFields = ['name', 'phone', 'email'];

    switch (orderSource) {
      case 'menu':
        return {
          customer: commonFields,
          additional: [],
        };

      case 'catering':
        const cateringFields = [
          'billingAddress.street',
          'billingAddress.city',
          'billingAddress.state',
          'billingAddress.zipCode',
        ];

        if (orderType === 'delivery') {
          cateringFields.push('deliveryDate', 'deliveryTime');
        } else if (orderType === 'pickup') {
          cateringFields.push('pickupDate', 'pickupTime');
        }

        return {
          customer: commonFields,
          additional: cateringFields,
        };

      case 'dine-in':
        return {
          customer: commonFields,
          additional: ['tableNumber'],
        };

      default:
        return {
          customer: commonFields,
          additional: [],
        };
    }
  }

  // Validate order data
  static validateOrderData(orderData, orderSource) {
    const errors = [];
    const requiredFields = this.getRequiredFields(orderSource, orderData.orderType);

    // Validate customer fields
    requiredFields.customer.forEach(field => {
      if (!orderData.customer?.[field]?.trim()) {
        errors.push(`${field} is required`);
      }
    });

    // Validate additional fields
    requiredFields.additional.forEach(fieldPath => {
      const value = this.getNestedValue(orderData, fieldPath);
      if (!value || (typeof value === 'string' && !value.trim())) {
        errors.push(`${fieldPath} is required`);
      }
    });

    // Validate items
    if (!orderData.items || orderData.items.length === 0) {
      errors.push('At least one item is required');
    }

    return errors;
  }

  // Helper to get nested object values
  static getNestedValue(obj, path) {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }
}

export default OrderService;
