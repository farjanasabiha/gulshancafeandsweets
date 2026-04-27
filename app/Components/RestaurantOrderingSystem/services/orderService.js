// API service for order management
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'https://admin.gulshansweetsny.com';

export class OrderService {
    /**
     * Validate a coupon code
     * @param {string} code - Coupon code
     * @param {string} orderType - Order type (ONLINE, DINE_IN, CATERING)
     * @param {number} orderAmount - Order subtotal amount
     * @returns {Promise<Object>} Validation result with coupon details and discount amount
     */
    static async validateCoupon(code, orderType = 'ONLINE', orderAmount) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/coupons/validate`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    code: code.toUpperCase(),
                    orderType,
                    orderAmount,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to validate coupon');
            }

            return data;
        } catch (error) {
            console.error('Error validating coupon:', error);
            throw error;
        }
    }

    /**
     * Create a new order
     * @param {Object} orderData - Order data
     * @returns {Promise<Object>} Created order details
     */
    static async createOrder(orderData) {
        try {
            console.log('Creating order with data:', orderData);
            console.log('API URL:', `${API_BASE_URL}/api/orders`);

            const response = await fetch(`${API_BASE_URL}/api/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData),
            });

            console.log('Order API response status:', response.status);

            const data = await response.json();
            console.log('Order API response data:', data);

            if (!response.ok) {
                console.error('Order creation failed on primary API:', data);
                // Retry with fallback admin URL if available
                const fallbackBase = 'https://admin.gulshansweetsny.com';
                if (API_BASE_URL !== fallbackBase) {
                    console.log('Retrying order creation on fallback API:', `${fallbackBase}/api/orders`);
                    const fallbackResp = await fetch(`${fallbackBase}/api/orders`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(orderData),
                    });
                    const fallbackData = await fallbackResp.json();
                    console.log('Fallback response status:', fallbackResp.status);
                    console.log('Fallback response data:', fallbackData);
                    if (fallbackResp.ok) {
                        return fallbackData;
                    }
                    throw new Error(fallbackData.error || data.error || 'Failed to create order');
                }
                throw new Error(data.error || 'Failed to create order');
            }

            console.log('Order created successfully:', data.order);
            return data;
        } catch (error) {
            console.error('Error creating order:', error);
            console.error('Error details:', error.message);
            throw error;
        }
    }

    /**
     * Get order by ID
     * @param {string} orderId - Order ID
     * @returns {Promise<Object>} Order details
     */
    static async getOrder(orderId) {
        try {
            const response = await fetch(`${API_BASE_URL}/api/orders/${orderId}`);

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Failed to fetch order');
            }

            return data;
        } catch (error) {
            console.error('Error fetching order:', error);
            throw error;
        }
    }

    /**
     * Transform cart items to backend API format
     * @param {Array} cartItems - Cart items from store
     * @returns {Array} Transformed items for API
     */
    static transformCartItemsForAPI(cartItems) {
        return cartItems.map(item => ({
            menuItemId: item.id,
            quantity: item.quantity,
            specialInstructions: item.specialInstructions || null,
        }));
    }

    /**
     * Prepare order data for API submission
     * @param {Object} params - Order parameters
     * @returns {Object} Formatted order data for API
     */
    static prepareOrderData({
        cart,
        customerInfo,
        deliveryAddress,
        serviceType,
        couponCode,
        tip,
        paymentMethod = 'STRIPE',
        specialNotes,
        tableNumber, // For dine-in orders
        // Billing information
        cardholderName,
        billingCountry,
        billingZip,
    }) {
        console.log('Preparing order data...');
        console.log('Cart items:', cart);
        console.log('Service type:', serviceType);

        const syntheticEmail = (!customerInfo.email && serviceType === 'DINE_IN')
            ? `${(customerInfo.phone || 'guest').replace(/[^0-9]/g, '') || Date.now()}@guest.local`
            : customerInfo.email;

        const orderData = {
            customerInfo: {
                fullName: customerInfo.fullName,
                email: syntheticEmail,
                phone: (customerInfo.phone || '').trim(),
                company: customerInfo.company || null,
            },
            items: this.transformCartItemsForAPI(cart),
            orderType: serviceType === 'DINE_IN' ? 'DINE_IN' : 'ONLINE',
            serviceType: serviceType,
            paymentMethod: paymentMethod,
            tip: tip || 0,
        };

        console.log('Transformed items:', orderData.items);

        // Add delivery address only for DELIVERY orders
        if (serviceType === 'DELIVERY' && deliveryAddress) {
            orderData.deliveryAddress = {
                street: deliveryAddress.street,
                city: deliveryAddress.city,
                state: deliveryAddress.state,
                zipCode: deliveryAddress.zipCode,
                apartment: deliveryAddress.apartment || null,
            };
        }

        // Add coupon code if provided
        if (couponCode && couponCode.trim()) {
            orderData.couponCode = couponCode.toUpperCase();
        }

        // Add special notes if provided
        if (specialNotes && specialNotes.trim()) {
            orderData.specialNotes = specialNotes;
        }

        // Add table number for dine-in orders
        if (serviceType === 'DINE_IN' && tableNumber && tableNumber.trim()) {
            orderData.tableNumber = tableNumber.trim();
        }

        // Add billing information if provided (for card payments)
        if (cardholderName && cardholderName.trim()) {
            orderData.cardholderName = cardholderName;
        }
        if (billingCountry) {
            orderData.billingCountry = billingCountry;
        }
        if (billingZip && billingZip.trim()) {
            orderData.billingZip = billingZip;
        }

        return orderData;
    }
}
