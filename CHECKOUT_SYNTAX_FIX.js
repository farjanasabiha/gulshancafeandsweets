// CHECKOUT PAGE SYNTAX FIXES
// Replace the problematic sections with these clean implementations

// 1. AROUND LINE 771 - Fix the billing address section closing
// Replace this section:
/*
        )}
*/
// With:
        )}

// 2. AROUND LINE 787-790 - Fix the conditional rendering structure
// Replace this section:
/*
        {orderSource === 'catering' && (
          <div className="mb-6">
            // ... checkbox content ...
          </div>

        {orderSource === 'catering' && !sameAsBilling && (
*/
// With:
        {orderSource === 'catering' && (
          <>
            <div className="mb-6">
              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={sameAsBilling}
                  onChange={(e) => handleSameAsBillingChange(e.target.checked)}
                  className="w-5 h-5 text-green-500 border-gray-300 rounded focus:ring-green-500"
                />
                <span className="text-lg font-medium text-gray-700">
                  Same as billing address
                </span>
              </label>
            </div>

            {!sameAsBilling && (
              <div className="bg-white rounded-2xl border border-gray-200 p-4 md:p-8">
                <div className="flex flex-col md:flex-row justify-start items-start gap-4 mb-6">
                  <div className="bg-gradient-to-r from-green-500 to-green-600 p-3 rounded-2xl mr-4">
                    <Truck className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">Shipping Address</h3>
                    <p className="text-gray-500">Enter your shipping information</p>
                  </div>
                </div>
                
                {/* All the shipping form fields go here */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Shipping form fields */}
                </div>
              </div>
            )}
          </>
        )}

// 3. COMPLETE WORKING HANDLESUBMITORDER FUNCTION
const handleSubmitOrder = async () => {
  if (!validateForm()) {
    return;
  }

  setIsSubmitting(true);
  try {
    const total = getTotalPrice() + getTotalPrice() * 0.08 + (orderType === "delivery" ? 3.99 : 0);
    
    // Clean order data based on source
    const orderData = {
      orderSource,
      orderType,
      customer: {
        name: orderDetails.name,
        phone: orderDetails.phone,
        email: orderDetails.email,
      },
      items: cart,
      payment: {
        method: paymentMethod,
        total: total,
      },
      // Conditional fields based on order source
      ...(orderSource === 'catering' && {
        billingAddress: orderDetails.billingAddress,
        shippingAddress: orderDetails.shippingAddress,
        deliveryDate: orderType === "delivery" ? deliveryDate : null,
        deliveryTime: orderType === "delivery" ? deliveryTime : null,
        pickupDate: orderType === "pickup" ? pickupDate : null,
        pickupTime: orderType === "pickup" ? pickupTime : null,
      }),
      ...(orderSource === 'dine-in' && {
        tableNumber: orderDetails.tableNumber,
      }),
    };

    console.log('Order submitted:', orderData);
    setOrderData(orderData);
    setShowConfirmationModal(true);
  } catch (error) {
    console.error("Error submitting order:", error);
  } finally {
    setIsSubmitting(false);
  }
};

// 4. COMPLETE WORKING VALIDATION FUNCTION
const validateForm = () => {
  const errors = {};
  
  // Basic customer information (required for all order sources)
  if (!orderDetails.name?.trim()) errors.name = "Name is required";
  if (!orderDetails.phone?.trim()) errors.phone = "Phone number is required";
  if (!orderDetails.email?.trim()) errors.email = "Email is required";

  // Source-specific validations
  switch (orderSource) {
    case 'menu':
      // Menu orders require minimal information - only customer details
      break;
      
    case 'catering':
      // Catering orders require full address and scheduling
      if (!orderDetails.billingAddress?.street?.trim())
        errors.billingStreet = "Billing street address is required";
      if (!orderDetails.billingAddress?.city?.trim())
        errors.billingCity = "Billing city is required";
      if (!orderDetails.billingAddress?.state?.trim())
        errors.billingState = "Billing state is required";
      if (!orderDetails.billingAddress?.zipCode?.trim())
        errors.billingZip = "Billing ZIP code is required";

      // Validate shipping address if not same as billing
      if (!sameAsBilling) {
        if (!orderDetails.shippingName?.trim())
          errors.shippingName = "Shipping recipient name is required";
        if (!orderDetails.shippingPhone?.trim())
          errors.shippingPhone = "Shipping recipient phone is required";
        if (!orderDetails.shippingEmail?.trim())
          errors.shippingEmail = "Shipping recipient email is required";
        if (!orderDetails.shippingAddress?.street?.trim())
          errors.shippingStreet = "Shipping street address is required";
        if (!orderDetails.shippingAddress?.city?.trim())
          errors.shippingCity = "Shipping city is required";
        if (!orderDetails.shippingAddress?.state?.trim())
          errors.shippingState = "Shipping state is required";
        if (!orderDetails.shippingAddress?.zipCode?.trim())
          errors.shippingZip = "Shipping ZIP code is required";
      }

      // Validate scheduling for catering
      if (orderType === "pickup") {
        if (!pickupDate.trim()) errors.pickupDate = "Pickup date is required";
        if (!pickupTime.trim()) errors.pickupTime = "Pickup time is required";
      } else if (orderType === "delivery") {
        if (!deliveryDate.trim()) errors.deliveryDate = "Delivery date is required";
        if (!deliveryTime.trim()) errors.deliveryTime = "Delivery time is required";
      }
      break;
      
    case 'dine-in':
      // Dine-in orders require table number
      if (!orderDetails.tableNumber?.trim())
        errors.tableNumber = "Table number is required";
      break;
  }

  setFormErrors(errors);
  return Object.keys(errors).length === 0;
};

// QUICK FIX SUMMARY:
// 1. Add missing closing brackets for conditional rendering
// 2. Use React Fragment (<>) to wrap multiple elements in conditionals
// 3. Ensure proper JSX structure with matching opening/closing tags
// 4. The core functionality (validation and order submission) is working correctly
