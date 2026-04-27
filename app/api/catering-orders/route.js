import { NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

// Database file path (using file system as simple storage)
const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "catering-orders.json");

// Ensure database directory exists
async function ensureDbExists() {
  try {
    if (!existsSync(DB_DIR)) {
      await mkdir(DB_DIR, { recursive: true });
    }
    if (!existsSync(DB_FILE)) {
      await writeFile(DB_FILE, JSON.stringify({ orders: [] }), "utf-8");
    }
  } catch (error) {
    console.error("Error ensuring database exists:", error);
  }
}

// Read orders from database
async function readOrders() {
  try {
    await ensureDbExists();
    const data = await readFile(DB_FILE, "utf-8");
    return JSON.parse(data).orders || [];
  } catch (error) {
    console.error("Error reading orders:", error);
    return [];
  }
}

// Write orders to database
async function writeOrders(orders) {
  try {
    await ensureDbExists();
    await writeFile(DB_FILE, JSON.stringify({ orders }, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing orders:", error);
    throw error;
  }
}

// Generate unique order ID
function generateOrderId() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 9);
  return `${timestamp}${random}`.toUpperCase();
}

// Generate order number
function generateOrderNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 90000) + 10000;
  return `CAT-${year}-${random}`;
}

// Calculate estimated delivery time
function calculateEstimatedTime(serviceType, eventDate) {
  if (eventDate) {
    return `Scheduled for ${new Date(eventDate).toLocaleDateString()}`;
  }
  return serviceType === "DELIVERY" ? "2-3 days" : "1-2 days";
}

// Validate catering order data
function validateCateringOrder(orderData) {
  const errors = [];

  // Required fields
  if (!orderData.orderType) errors.push("Order type is required");
  if (!orderData.items || orderData.items.length === 0) {
    errors.push("At least one menu item is required");
  }

  // Customer info validation
  if (!orderData.customerInfo?.name) errors.push("Customer name is required");
  if (!orderData.customerInfo?.email) errors.push("Customer email is required");
  if (!orderData.customerInfo?.phone) errors.push("Customer phone is required");

  // Event details validation
  if (!orderData.eventDetails?.eventDate) errors.push("Event date is required");
  if (!orderData.eventDetails?.eventTime) errors.push("Event time is required");

  // Service type validation
  if (
    !orderData.serviceType ||
    !["DELIVERY", "PICKUP"].includes(orderData.serviceType)
  ) {
    errors.push("Service type must be DELIVERY or PICKUP");
  }

  // Delivery address validation (only for delivery)
  if (orderData.serviceType === "DELIVERY") {
    if (!orderData.deliveryAddress?.street)
      errors.push("Delivery street address is required");
    if (!orderData.deliveryAddress?.city)
      errors.push("Delivery city is required");
    if (!orderData.deliveryAddress?.state)
      errors.push("Delivery state is required");
    if (!orderData.deliveryAddress?.zipCode)
      errors.push("Delivery ZIP code is required");
  }

  // Pricing validation
  if (!orderData.pricing?.subtotal || orderData.pricing.subtotal < 0) {
    errors.push("Valid subtotal is required");
  }
  if (!orderData.pricing?.total || orderData.pricing.total < 0) {
    errors.push("Valid total is required");
  }

  // Payment validation
  if (!orderData.paymentMethod) errors.push("Payment method is required");

  return errors;
}

// Transform order data to standard format
function transformCateringOrder(orderData) {
  const orderId = generateOrderId();
  const orderNumber = generateOrderNumber();
  const now = new Date().toISOString();

  return {
    id: orderId,
    orderNumber: orderNumber,
    orderType: "CATERING",
    orderSource: "CATERING",
    status: "PENDING",

    // Customer information
    customer: {
      name: orderData.customerInfo.name,
      email: orderData.customerInfo.email,
      phone: orderData.customerInfo.phone,
      company: orderData.customerInfo.company || null,
    },

    // Order items
    items: orderData.items.map((item) => ({
      name: item.name,
      quantity: item.quantity,
      pricePerServing: item.pricePerServing,
      category: item.category,
      total: item.quantity * item.pricePerServing,
    })),

    // Event details
    eventDetails: {
      eventDate: orderData.eventDetails.eventDate,
      eventTime: orderData.eventDetails.eventTime,
      guestCount: orderData.eventDetails.guestCount,
      eventType: orderData.eventDetails.eventType || null,
      specialRequests: orderData.eventDetails.specialRequests || null,
    },

    // Service information
    serviceType: orderData.serviceType,
    deliveryAddress:
      orderData.serviceType === "DELIVERY"
        ? {
            street: orderData.deliveryAddress.street,
            apartment: orderData.deliveryAddress.apartment || null,
            city: orderData.deliveryAddress.city,
            state: orderData.deliveryAddress.state,
            zipCode: orderData.deliveryAddress.zipCode,
            country: "USA",
          }
        : null,

    // Pricing breakdown
    pricing: {
      subtotal: parseFloat(orderData.pricing.subtotal.toFixed(2)),
      tax: parseFloat(orderData.pricing.tax.toFixed(2)),
      total: parseFloat(orderData.pricing.total.toFixed(2)),
      advancePayment: parseFloat(orderData.pricing.advancePayment.toFixed(2)),
      balanceDue: parseFloat(orderData.pricing.balanceDue.toFixed(2)),
    },

    // Payment information
    payment: {
      method: orderData.paymentMethod,
      status: orderData.paymentStatus || "PENDING",
      stripePaymentIntentId: orderData.stripePaymentIntentId || null,
      advancePaid:
        orderData.paymentStatus === "PAID"
          ? orderData.pricing.advancePayment
          : 0,
      balanceDue:
        orderData.paymentStatus === "PAID"
          ? orderData.pricing.balanceDue
          : orderData.pricing.total,
    },

    // Timestamps
    createdAt: now,
    updatedAt: now,
    estimatedTime: calculateEstimatedTime(
      orderData.serviceType,
      orderData.eventDetails.eventDate,
    ),

    // Additional metadata
    metadata: {
      source: "website",
      userAgent: orderData.userAgent || null,
      ipAddress: orderData.ipAddress || null,
    },
  };
}

// Main app URL (where catering orders are stored)
const ADMIN_API_URL =
  process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.gulshansweetsny.com";

// POST - Create new catering order
export async function POST(request) {
  try {
    const orderData = await request.json();

    console.log(
      "Received catering order request:",
      JSON.stringify(orderData, null, 2),
    );

    // Validate order data
    const validationErrors = validateCateringOrder(orderData);
    if (validationErrors.length > 0) {
      console.error("Validation errors:", validationErrors);
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          errors: validationErrors,
        },
        { status: 400 },
      );
    }

    // Transform order data
    const transformedOrder = transformCateringOrder(orderData);

    // Read existing orders
    const existingOrders = await readOrders();

    // Add new order
    existingOrders.push(transformedOrder);

    // Write back to database
    await writeOrders(existingOrders);

    console.log(
      "Catering order created successfully:",
      transformedOrder.orderNumber,
    );

    // Send notification to Admin Dashboard
    try {
      await fetch(`${ADMIN_API_URL}/api/notifications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "CATERING_REQUEST",
          title: "New Catering Order",
          message: `New catering order #${transformedOrder.orderNumber} from ${transformedOrder.customer.name}`,
          data: {
            orderNumber: transformedOrder.orderNumber,
            orderId: transformedOrder.id,
            customerName: transformedOrder.customer.name,
            total: transformedOrder.pricing.total,
          },
        }),
      });
      console.log("Notification sent to admin dashboard");
    } catch (notifyError) {
      console.error(
        "Failed to send notification to admin dashboard:",
        notifyError,
      );
      // Don't fail the request if notification fails
    }

    // Return success response
    return NextResponse.json(
      {
        success: true,
        order: transformedOrder,
        message: "Catering order created successfully",
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Error creating catering order:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500 },
    );
  }
}

// GET - Retrieve catering orders with filters or track single order
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    // Check if tracking a single order by order number
    const orderNumber = searchParams.get("orderNumber");
    if (orderNumber) {
      // Track single catering order
      const orders = await readOrders();
      const order = orders.find(
        (o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase(),
      );

      if (!order) {
        return NextResponse.json(
          { success: false, error: "Catering order not found" },
          { status: 404 },
        );
      }

      return NextResponse.json({
        success: true,
        ok: true,
        order: order,
        orderType: "CATERING",
      });
    }

    // Parse query parameters for listing orders
    const status = searchParams.get("status");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 50;

    // Read all orders
    let orders = await readOrders();

    // Apply filters
    if (status && status !== "all") {
      orders = orders.filter(
        (order) => order.status.toLowerCase() === status.toLowerCase(),
      );
    }

    if (startDate) {
      orders = orders.filter(
        (order) => new Date(order.createdAt) >= new Date(startDate),
      );
    }

    if (endDate) {
      orders = orders.filter(
        (order) => new Date(order.createdAt) <= new Date(endDate),
      );
    }

    if (search) {
      const searchLower = search.toLowerCase();
      orders = orders.filter(
        (order) =>
          order.orderNumber.toLowerCase().includes(searchLower) ||
          order.customer.name.toLowerCase().includes(searchLower) ||
          order.customer.email.toLowerCase().includes(searchLower) ||
          order.customer.phone.includes(search),
      );
    }

    // Sort by creation date (newest first)
    orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Calculate statistics
    const stats = {
      totalOrders: orders.length,
      pendingOrders: orders.filter((o) => o.status === "PENDING").length,
      totalRevenue: orders
        .filter((o) => o.payment.status === "PAID")
        .reduce((sum, o) => sum + o.pricing.total, 0),
      totalGuests: orders.reduce(
        (sum, o) => sum + (o.eventDetails?.guestCount || 0),
        0,
      ),
      averageOrderValue:
        orders.length > 0
          ? orders.reduce((sum, o) => sum + o.pricing.total, 0) / orders.length
          : 0,
    };

    // Pagination
    const total = orders.length;
    const pages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedOrders = orders.slice(startIndex, endIndex);

    return NextResponse.json({
      success: true,
      orders: paginatedOrders,
      stats: stats,
      pagination: {
        page,
        limit,
        total,
        pages,
        hasMore: endIndex < total,
      },
    });
  } catch (error) {
    console.error("Error fetching catering orders:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500 },
    );
  }
}

// PUT - Update catering order
export async function PUT(request) {
  try {
    const data = await request.json();
    const id = data.id || data.orderId;
    const { status, paymentStatus, updates } = data;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Order ID is required" },
        { status: 400 },
      );
    }

    const orders = await readOrders();
    const orderIndex = orders.findIndex((o) => o.id === id);

    if (orderIndex === -1) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 },
      );
    }

    // Update fields
    const updatedOrder = {
      ...orders[orderIndex],
      ...updates, // Apply generic updates first
      updatedAt: new Date().toISOString(),
    };

    // Apply specific status updates
    if (status) updatedOrder.status = status;

    // Handle payment status changes specifically
    if (paymentStatus) {
      updatedOrder.payment.status = paymentStatus;
      if (paymentStatus === "PAID") {
        updatedOrder.payment.balanceDue = 0;
        updatedOrder.payment.advancePaid = updatedOrder.pricing.total;
        updatedOrder.pricing.balanceDue = 0;
        updatedOrder.pricing.advancePayment = updatedOrder.pricing.total;
      }
    }

    orders[orderIndex] = updatedOrder;
    await writeOrders(orders);

    return NextResponse.json({
      success: true,
      message: "Order updated successfully",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Error updating catering order:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500 },
    );
  }
}

// DELETE - Delete catering order
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Order ID is required" },
        { status: 400 },
      );
    }

    let orders = await readOrders();
    const initialLength = orders.length;
    orders = orders.filter((o) => o.id !== id);

    if (orders.length === initialLength) {
      return NextResponse.json(
        { success: false, error: "Order not found" },
        { status: 404 },
      );
    }

    await writeOrders(orders);

    return NextResponse.json({
      success: true,
      message: "Order deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting catering order:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500 },
    );
  }
}
