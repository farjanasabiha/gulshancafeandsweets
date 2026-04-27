import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

// Order Schema based on order types
const OrderSchema = {
  // Common fields for all order types
  id: String,
  orderNumber: String,
  orderType: String, // 'pickup' | 'delivery'
  orderSource: String, // 'menu' | 'catering' | 'dine-in'
  status: String, // 'pending' | 'confirmed' | 'preparing' | 'ready' | 'out_for_delivery' | 'delivered' | 'cancelled'

  // Customer information (required for all)
  customer: {
    name: String,
    phone: String,
    email: String,
  },

  // Cart items (required for all)
  items: [{
    id: String,
    name: String,
    price: Number,
    quantity: Number,
    customizations: [String],
  }],

  // Payment information (required for all)
  payment: {
    method: String, // 'card' | 'cash' | 'bank' | 'apple'
    status: String, // 'pending' | 'paid' | 'failed'
    total: Number,
    subtotal: Number,
    tax: Number,
    deliveryFee: Number,
  },

  // Conditional fields based on orderSource

  // For 'menu' orders: minimal fields
  menuOrder: {
    // No additional fields needed
    // tableNumber: null,
    // deliveryDate: null,
    // deliveryTime: null,
  },

  // For 'catering' orders: full address and scheduling
  cateringOrder: {
    tableNumber: String,
    billingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    shippingAddress: {
      street: String,
      city: String,
      state: String,
      zipCode: String,
      country: String,
    },
    shippingContact: {
      name: String,
      phone: String,
      email: String,
    },
    sameAsBilling: Boolean,
    deliveryDate: String,
    deliveryTime: String,
    pickupDate: String,
    pickupTime: String,
    specialInstructions: String,
  },

  // For 'dine-in' orders: table information
  dineInOrder: {
    tableNumber: String, // Required for dine-in
    reservationTime: String,
    guestCount: Number,
    specialRequests: String,
  },

  // Timestamps
  createdAt: Date,
  updatedAt: Date,
  estimatedTime: String,
};

// Validate order data based on order source
function validateOrderData(orderData) {
  const errors = [];

  // Common validations
  if (!orderData.customer?.name) errors.push('Customer name is required');
  if (!orderData.customer?.phone) errors.push('Customer phone is required');
  if (!orderData.customer?.email) errors.push('Customer email is required');
  if (!orderData.items || orderData.items.length === 0) errors.push('Order items are required');
  if (!orderData.payment?.method) errors.push('Payment method is required');

  // Source-specific validations
  switch (orderData.orderSource) {
    case 'menu':
      // Menu orders require minimal information
      // No additional validations needed
      break;

    case 'catering':
      // Catering orders require full address and scheduling
      if (orderData.orderType === 'delivery') {
        if (!orderData.deliveryDate) errors.push('Delivery date is required for catering orders');
        if (!orderData.deliveryTime) errors.push('Delivery time is required for catering orders');
        if (!orderData.billingAddress?.street) errors.push('Billing address is required for catering orders');
        if (!orderData.billingAddress?.city) errors.push('Billing city is required for catering orders');
        if (!orderData.billingAddress?.state) errors.push('Billing state is required for catering orders');
        if (!orderData.billingAddress?.zipCode) errors.push('Billing ZIP code is required for catering orders');

        if (!orderData.sameAsBilling) {
          if (!orderData.shippingAddress?.street) errors.push('Shipping address is required');
          if (!orderData.shippingContact?.name) errors.push('Shipping contact name is required');
          if (!orderData.shippingContact?.phone) errors.push('Shipping contact phone is required');
        }
      } else if (orderData.orderType === 'pickup') {
        if (!orderData.pickupDate) errors.push('Pickup date is required for catering orders');
        if (!orderData.pickupTime) errors.push('Pickup time is required for catering orders');
      }
      break;

    case 'dine-in':
      // Dine-in orders require table information
      if (!orderData.tableNumber) errors.push('Table number is required for dine-in orders');
      break;

    default:
      errors.push('Invalid order source');
  }

  return errors;
}

// Transform order data based on source
function transformOrderData(orderData) {
  const baseOrder = {
    id: generateOrderId(),
    orderNumber: generateOrderNumber(orderData.orderSource),
    orderType: orderData.orderType,
    orderSource: orderData.orderSource,
    status: 'pending',
    customer: {
      name: orderData.customer.name,
      phone: orderData.customer.phone,
      email: orderData.customer.email,
    },
    items: orderData.items,
    payment: {
      method: orderData.payment.method,
      status: 'pending',
      total: orderData.payment.total,
      subtotal: orderData.payment.subtotal,
      tax: orderData.payment.tax,
      deliveryFee: orderData.payment.deliveryFee || 0,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    estimatedTime: calculateEstimatedTime(orderData.orderType, orderData.orderSource),
  };

  // Add source-specific fields
  switch (orderData.orderSource) {
    case 'menu':
      // Menu orders: keep minimal
      return {
        ...baseOrder,
        tableNumber: null,
        deliveryDate: null,
        deliveryTime: null,
        pickupDate: null,
        pickupTime: null,
      };

    case 'catering':
      return {
        ...baseOrder,
        tableNumber: orderData.tableNumber || null,
        billingAddress: orderData.billingAddress,
        shippingAddress: orderData.sameAsBilling ? orderData.billingAddress : orderData.shippingAddress,
        shippingContact: orderData.sameAsBilling ? baseOrder.customer : orderData.shippingContact,
        sameAsBilling: orderData.sameAsBilling,
        deliveryDate: orderData.orderType === 'delivery' ? orderData.deliveryDate : null,
        deliveryTime: orderData.orderType === 'delivery' ? orderData.deliveryTime : null,
        pickupDate: orderData.orderType === 'pickup' ? orderData.pickupDate : null,
        pickupTime: orderData.orderType === 'pickup' ? orderData.pickupTime : null,
        specialInstructions: orderData.specialInstructions || null,
      };

    case 'dine-in':
      return {
        ...baseOrder,
        tableNumber: orderData.tableNumber,
        reservationTime: orderData.reservationTime || null,
        guestCount: orderData.guestCount || 1,
        specialRequests: orderData.specialRequests || null,
        orderType: 'dine-in', // Override orderType for dine-in
      };

    default:
      return baseOrder;
  }
}

// Helper functions
function generateOrderId() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 5);
  return `ORD-${timestamp}-${random}`.toUpperCase();
}

function generateOrderNumber(orderSource) {
  const prefix = {
    'menu': 'MNU',
    'catering': 'CAT',
    'dine-in': 'DIN'
  }[orderSource] || 'ORD';

  const number = Math.floor(Math.random() * 9000) + 1000;
  return `${prefix}-${number}`;
}

function calculateEstimatedTime(orderType, orderSource) {
  const baseTimes = {
    'menu': { pickup: '15-20 min', delivery: '25-35 min' },
    'catering': { pickup: '30-45 min', delivery: '45-60 min' },
    'dine-in': { 'dine-in': '20-30 min' }
  };

  return baseTimes[orderSource]?.[orderType] || '20-30 min';
}

async function sendOrderEmail(order) {
  const adminEmail = process.env.ADMIN_EMAIL || 'syeddhussainusa@gmail.com';
  const fromEmail = process.env.MAIL_FROM || process.env.SMTP_USER || 'no-reply@gulshanCafe.local';
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) {
    return { sent: false, reason: 'smtp_not_configured' };
  }
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  const fmt = (n) => `$${Number(n || 0).toFixed(2)}`;
  const createdAt = order.createdAt ? new Date(order.createdAt) : new Date();
  const dateStr = createdAt.toLocaleString('en-US', { hour12: true });
  const itemsHtml = order.items.map(i => `
    <tr>
      <td style="padding:12px;border-bottom:1px solid #eaeaea;">
        <div style="font-weight:600;color:#111827;">${i.name}</div>
        ${i.customizations && i.customizations.length ? `<div style="font-size:12px;color:#6b7280;margin-top:4px;">${i.customizations.join(', ')}</div>` : ``}
      </td>
      <td style="padding:12px;border-bottom:1px solid #eaeaea;text-align:center;color:#111827;">${i.quantity}</td>
      <td style="padding:12px;border-bottom:1px solid #eaeaea;text-align:right;color:#111827;">${fmt(i.price * i.quantity)}</td>
    </tr>
  `).join('');
  const billing = order.billingAddress ? `
    <tr>
      <td style="padding:4px 0;color:#374151;">${order.billingAddress.street}</td>
    </tr>
    <tr>
      <td style="padding:2px 0;color:#6b7280;">${order.billingAddress.city}, ${order.billingAddress.state} ${order.billingAddress.zipCode}</td>
    </tr>
  ` : '';
  const shipping = order.shippingAddress ? `
    <tr>
      <td style="padding:4px 0;color:#374151;">${order.shippingAddress.street}</td>
    </tr>
    <tr>
      <td style="padding:2px 0;color:#6b7280;">${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}</td>
    </tr>
    ${order.shippingContact ? `<tr><td style="padding:2px 0;color:#6b7280;">${order.shippingContact.name} • ${order.shippingContact.phone} • ${order.shippingContact.email || ''}</td></tr>` : ``}
  ` : '';
  const dineIn = order.tableNumber ? `
    <tr><td style="padding:2px 0;color:#374151;">Table: ${order.tableNumber}</td></tr>
    ${order.guestCount ? `<tr><td style="padding:2px 0;color:#6b7280;">Guests: ${order.guestCount}</td></tr>` : ``}
  ` : '';
  const metaRows = `
    <tr>
      <td style="padding:2px 0;color:#374151;">Source: ${order.orderSource}</td>
      <td style="padding:2px 0;color:#374151;text-align:right;">Type: ${order.orderType}</td>
    </tr>
    <tr>
      <td style="padding:2px 0;color:#6b7280;">Created: ${dateStr}</td>
      <td style="padding:2px 0;color:#6b7280;text-align:right;">ETA: ${order.estimatedTime || '-'}</td>
    </tr>
  `;
  const html = `
  <!doctype html>
  <html>
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:0;background:#f3f4f6;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="background:#f3f4f6;">
      <tr>
        <td align="center" style="padding:24px;">
          <table role="presentation" cellpadding="0" cellspacing="0" width="640" style="width:640px;max-width:100%;background:#ffffff;border-radius:12px;overflow:hidden;font-family:system-ui,-apple-system,Segoe UI,Roboto,Ubuntu,'Helvetica Neue',Arial;">
            <tr>
              <td style="background:#004a24;color:#ffffff;padding:20px 24px;font-size:18px;font-weight:700;">
                Gulshan Cafe · Order ${order.orderNumber}
              </td>
            </tr>
            <tr>
              <td style="padding:20px 24px;border-bottom:1px solid #e5e7eb;">
                <table role="presentation" width="100%">
                  ${metaRows}
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:20px 24px;border-bottom:1px solid #e5e7eb;">
                <table role="presentation" width="100%">
                  <tr>
                    <td style="vertical-align:top;width:50%;">
                      <div style="font-weight:700;color:#111827;margin-bottom:8px;">Customer</div>
                      <div style="color:#374151;">${order.customer.name}</div>
                      <div style="color:#6b7280;">${order.customer.phone}</div>
                      <div style="color:#6b7280;">${order.customer.email}</div>
                    </td>
                    <td style="vertical-align:top;width:50%;">
                      ${order.orderSource === 'catering' ? `
                        <div style="font-weight:700;color:#111827;margin-bottom:8px;">Billing Address</div>
                        <table role="presentation" width="100%">${billing}</table>
                        <div style="height:12px;"></div>
                        <div style="font-weight:700;color:#111827;margin-bottom:8px;">Shipping Address</div>
                        <table role="presentation" width="100%">${shipping}</table>
                      ` : dineIn}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 24px 8px 24px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;">
                  <thead>
                    <tr>
                      <th align="left" style="padding:12px;border-bottom:2px solid #111827;color:#111827;font-size:14px;">Item</th>
                      <th align="center" style="padding:12px;border-bottom:2px solid #111827;color:#111827;font-size:14px;">Qty</th>
                      <th align="right" style="padding:12px;border-bottom:2px solid #111827;color:#111827;font-size:14px;">Total</th>
                    </tr>
                  </thead>
                  <tbody>${itemsHtml}</tbody>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:8px 24px 20px 24px;">
                <table role="presentation" width="100%">
                  <tr>
                    <td style="padding:6px 0;color:#374151;">Subtotal</td>
                    <td align="right" style="padding:6px 0;color:#111827;font-weight:600;">${fmt(order.payment.subtotal)}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#374151;">Tax</td>
                    <td align="right" style="padding:6px 0;color:#111827;font-weight:600;">${fmt(order.payment.tax)}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#374151;">Delivery Fee</td>
                    <td align="right" style="padding:6px 0;color:#111827;font-weight:600;">${fmt(order.payment.deliveryFee || 0)}</td>
                  </tr>
                  <tr>
                    <td style="padding:10px 0;color:#111827;font-weight:700;border-top:1px solid #e5e7eb;">Total</td>
                    <td align="right" style="padding:10px 0;color:#111827;font-weight:700;border-top:1px solid #e5e7eb;">${fmt(order.payment.total)}</td>
                  </tr>
                  <tr>
                    <td style="padding:6px 0;color:#6b7280;">Payment</td>
                    <td align="right" style="padding:6px 0;color:#6b7280;text-transform:capitalize;">${order.payment.method}</td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="background:#f9fafb;padding:16px 24px;color:#6b7280;font-size:12px;">
                Gulshan Cafe · This is an automated receipt email for order ${order.orderNumber}.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;
  const info = await transporter.sendMail({
    from: fromEmail,
    to: adminEmail,
    subject: `New Order ${order.orderNumber} (${order.orderSource})`,
    html,
  });
  return { sent: true, messageId: info.messageId };
}

// API Routes
export async function POST(request) {
  try {
    const orderData = await request.json();

    // Validate order data
    const validationErrors = validateOrderData(orderData);
    if (validationErrors.length > 0) {
      return NextResponse.json(
        {
          success: false,
          errors: validationErrors
        },
        { status: 400 }
      );
    }

    // Transform and create order
    const transformedOrder = transformOrderData(orderData);

    // Here you would typically save to database
    // await saveOrderToDatabase(transformedOrder);

    const emailResult = await sendOrderEmail(transformedOrder).catch(() => ({ sent: false, reason: 'send_failed' }));
    return NextResponse.json({
      success: true,
      order: transformedOrder,
      email: emailResult,
      message: 'Order created successfully'
    });

  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error'
      },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const orderSource = searchParams.get('source');
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page')) || 1;
    const limit = parseInt(searchParams.get('limit')) || 10;

    // Here you would typically fetch from database with filters
    // const orders = await getOrdersFromDatabase({ orderSource, status, page, limit });

    // Simulate database fetch
    const mockOrders = [];

    return NextResponse.json({
      success: true,
      orders: mockOrders,
      pagination: {
        page,
        limit,
        total: 0,
        pages: 0
      }
    });

  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json(
      {
        success: false,
        error: 'Internal server error'
      },
      { status: 500 }
    );
  }
}
