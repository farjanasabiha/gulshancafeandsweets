import { NextResponse } from "next/server";
import { writeFile, readFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import path from "path";
import nodemailer from "nodemailer";

// Database file path
const DB_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DB_DIR, "contact-messages.json");

// Admin API URL
const ADMIN_API_URL =
  process.env.NEXT_PUBLIC_ADMIN_URL || "https://admin.gulshansweetsny.com";

// CORS headers for cross-origin requests
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

// Ensure database directory exists
async function ensureDbExists() {
  try {
    if (!existsSync(DB_DIR)) {
      await mkdir(DB_DIR, { recursive: true });
    }
    if (!existsSync(DB_FILE)) {
      await writeFile(DB_FILE, JSON.stringify({ messages: [] }), "utf-8");
    }
  } catch (error) {
    console.error("Error ensuring database exists:", error);
  }
}

// Read messages from database
async function readMessages() {
  try {
    await ensureDbExists();
    const data = await readFile(DB_FILE, "utf-8");
    return JSON.parse(data).messages || [];
  } catch (error) {
    console.error("Error reading messages:", error);
    return [];
  }
}

// Write messages to database
async function writeMessages(messages) {
  try {
    await ensureDbExists();
    await writeFile(DB_FILE, JSON.stringify({ messages }, null, 2), "utf-8");
  } catch (error) {
    console.error("Error writing messages:", error);
    throw error;
  }
}

// Generate unique message ID
function generateMessageId() {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 9);
  return `${timestamp}${random}`.toUpperCase();
}

// Generate message number
function generateMessageNumber() {
  const year = new Date().getFullYear();
  const random = Math.floor(Math.random() * 90000) + 10000;
  return `MSG-${year}-${random}`;
}

// OPTIONS handler for CORS preflight requests
export async function OPTIONS(request) {
  return NextResponse.json({}, { headers: corsHeaders });
}

// Validate contact message
function validateContactMessage(messageData) {
  const errors = [];

  if (!messageData.name?.trim()) errors.push("Name is required");
  if (!messageData.email?.trim()) errors.push("Email is required");
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(messageData.email)) {
    errors.push("Valid email is required");
  }
  if (!messageData.message?.trim()) errors.push("Message is required");

  return errors;
}

// Transform message data
function transformContactMessage(messageData) {
  const messageId = generateMessageId();
  const messageNumber = generateMessageNumber();
  const now = new Date().toISOString();

  return {
    id: messageId,
    messageNumber: messageNumber,
    name: messageData.name.trim(),
    email: messageData.email.trim().toLowerCase(),
    phone: messageData.phone?.trim() || null,
    service: messageData.service || null,
    subject: messageData.subject?.trim() || null,
    message: messageData.message.trim(),
    status: "UNREAD", // UNREAD, READ, REPLIED, ARCHIVED
    priority: "NORMAL", // LOW, NORMAL, HIGH, URGENT
    assignedTo: null,
    reply: null,
    tags: [],
    metadata: {
      source: "website",
      userAgent: messageData.userAgent || null,
      ipAddress: messageData.ipAddress || null,
    },
    createdAt: now,
    updatedAt: now,
    readAt: null,
    repliedAt: null,
  };
}

// POST - Create new contact message
export async function POST(request) {
  try {
    const messageData = await request.json();

    console.log(
      "Received contact message:",
      JSON.stringify(messageData, null, 2),
    );

    // Validate message data
    const validationErrors = validateContactMessage(messageData);
    if (validationErrors.length > 0) {
      console.error("Validation errors:", validationErrors);
      return NextResponse.json(
        {
          success: false,
          error: "Validation failed",
          errors: validationErrors,
        },
        { status: 400, headers: corsHeaders },
      );
    }

    // Transform message data
    const transformedMessage = transformContactMessage(messageData);

    // 1. Save to local database (contact-messages.json)
    try {
      const messages = await readMessages();
      messages.push(transformedMessage);
      await writeMessages(messages);
      console.log(
        "Saved message to local database:",
        transformedMessage.messageNumber,
      );
    } catch (dbError) {
      console.error("Failed to save to local database:", dbError);
    }

    // Send notification to Admin Dashboard
    try {
      await fetch(`${ADMIN_API_URL}/api/notifications`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "CONTACT_MESSAGE",
          title: "New Contact Message",
          message: `New message from ${transformedMessage.name}: ${transformedMessage.subject || "No Subject"}`,
          data: {
            messageId: transformedMessage.id,
            name: transformedMessage.name,
            email: transformedMessage.email,
            subject: transformedMessage.subject,
          },
        }),
      });
      console.log("Notification sent to admin dashboard");
    } catch (notifyError) {
      console.error(
        "Failed to send notification to admin dashboard:",
        notifyError,
      );
    }

    // 2. Send Email Notification
    if (
      process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS
    ) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: Number(process.env.SMTP_PORT) === 465,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
          },
        });

        const mailOptions = {
          from: process.env.MAIL_FROM || process.env.SMTP_USER,
          to: process.env.ADMIN_EMAIL || process.env.SMTP_USER,
          subject: `New Contact Message: ${transformedMessage.subject || "No Subject"}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #ea580c;">New Contact Message</h2>
              <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px;">
                <p><strong>Name:</strong> ${transformedMessage.name}</p>
                <p><strong>Email:</strong> ${transformedMessage.email}</p>
                <p><strong>Phone:</strong> ${transformedMessage.phone || "N/A"}</p>
                <p><strong>Service:</strong> ${transformedMessage.service || "N/A"}</p>
                <p><strong>Subject:</strong> ${transformedMessage.subject || "N/A"}</p>
                <hr style="border: 1px solid #e5e7eb; margin: 15px 0;">
                <p><strong>Message:</strong></p>
                <p style="white-space: pre-wrap;">${transformedMessage.message}</p>
              </div>
              <p style="color: #6b7280; font-size: 12px; margin-top: 20px;">
                Message ID: ${transformedMessage.messageNumber}
              </p>
            </div>
          `,
        };

        await transporter.sendMail(mailOptions);
        console.log("Email notification sent successfully");
      } catch (emailError) {
        console.error("Failed to send email:", emailError);
      }
    } else {
      console.warn("SMTP not configured, skipping email notification");
    }

    return NextResponse.json(
      {
        success: true,
        message: transformedMessage,
        messageText:
          "Thank you for contacting us! We will get back to you soon.",
      },
      { status: 201, headers: corsHeaders },
    );
  } catch (error) {
    console.error("Error creating contact message:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

// GET - Retrieve contact messages with filters
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);

    // Parse query parameters
    const status = searchParams.get("status");
    const priority = searchParams.get("priority");
    const service = searchParams.get("service");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 50;

    // Read all messages
    let messages = await readMessages();

    // Apply filters
    if (status && status !== "all") {
      messages = messages.filter(
        (msg) => msg.status.toLowerCase() === status.toLowerCase(),
      );
    }

    if (priority && priority !== "all") {
      messages = messages.filter(
        (msg) => msg.priority.toLowerCase() === priority.toLowerCase(),
      );
    }

    if (service && service !== "all") {
      messages = messages.filter(
        (msg) => msg.service?.toLowerCase() === service.toLowerCase(),
      );
    }

    if (startDate) {
      messages = messages.filter(
        (msg) => new Date(msg.createdAt) >= new Date(startDate),
      );
    }

    if (endDate) {
      messages = messages.filter(
        (msg) => new Date(msg.createdAt) <= new Date(endDate),
      );
    }

    if (search) {
      const searchLower = search.toLowerCase();
      messages = messages.filter(
        (msg) =>
          msg.messageNumber.toLowerCase().includes(searchLower) ||
          msg.name.toLowerCase().includes(searchLower) ||
          msg.email.toLowerCase().includes(searchLower) ||
          msg.message.toLowerCase().includes(searchLower) ||
          msg.phone?.includes(search),
      );
    }

    // Sort by creation date (newest first)
    messages.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

    // Calculate statistics
    const stats = {
      totalMessages: messages.length,
      unreadMessages: messages.filter((m) => m.status === "UNREAD").length,
      readMessages: messages.filter((m) => m.status === "READ").length,
      repliedMessages: messages.filter((m) => m.status === "REPLIED").length,
      archivedMessages: messages.filter((m) => m.status === "ARCHIVED").length,
      highPriorityMessages: messages.filter(
        (m) => m.priority === "HIGH" || m.priority === "URGENT",
      ).length,
    };

    // Pagination
    const total = messages.length;
    const pages = Math.ceil(total / limit);
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedMessages = messages.slice(startIndex, endIndex);

    return NextResponse.json(
      {
        success: true,
        messages: paginatedMessages,
        stats: stats,
        pagination: {
          page,
          limit,
          total,
          pages,
          hasMore: endIndex < total,
        },
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    console.error("Error fetching contact messages:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

// PUT - Update contact message
export async function PUT(request) {
  try {
    const data = await request.json();
    const id = data.id || data.messageId; // Support both id and messageId
    const { status, priority, assignedTo, reply, tags, notes } = data;

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Message ID is required" },
        { status: 400, headers: corsHeaders },
      );
    }

    // Read existing messages
    const messages = await readMessages();

    // Find message index
    const messageIndex = messages.findIndex((msg) => msg.id === id);

    if (messageIndex === -1) {
      return NextResponse.json(
        { success: false, error: "Message not found" },
        { status: 404, headers: corsHeaders },
      );
    }

    // Update message
    const now = new Date().toISOString();
    const updatedMessage = {
      ...messages[messageIndex],
      updatedAt: now,
    };

    if (status) {
      updatedMessage.status = status;
      if (status === "READ" && !updatedMessage.readAt) {
        updatedMessage.readAt = now;
      }
      if (status === "REPLIED" && !updatedMessage.repliedAt) {
        updatedMessage.repliedAt = now;
      }
    }

    if (priority) updatedMessage.priority = priority;
    if (assignedTo !== undefined) updatedMessage.assignedTo = assignedTo;
    if (notes) updatedMessage.notes = notes;

    if (reply) {
      updatedMessage.reply = reply;
      updatedMessage.status = "REPLIED";
      updatedMessage.repliedAt = now;
    }

    if (tags) updatedMessage.tags = tags;

    messages[messageIndex] = updatedMessage;

    // Write back to database
    await writeMessages(messages);

    return NextResponse.json(
      {
        success: true,
        message: "Message updated successfully",
        data: updatedMessage,
        // Keep legacy support for message field
        messageText: "Message updated successfully",
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    console.error("Error updating contact message:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500, headers: corsHeaders },
    );
  }
}

// DELETE - Delete contact message
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Message ID is required" },
        { status: 400, headers: corsHeaders },
      );
    }

    // Read existing messages
    const messages = await readMessages();
    const initialLength = messages.length;

    // Filter out the message to delete
    const filteredMessages = messages.filter((msg) => msg.id !== id);

    if (filteredMessages.length === messages.length) {
      return NextResponse.json(
        { success: false, error: "Message not found" },
        { status: 404, headers: corsHeaders },
      );
    }

    // Write back to database
    await writeMessages(filteredMessages);

    return NextResponse.json(
      {
        success: true,
        message: "Message deleted successfully",
      },
      { headers: corsHeaders },
    );
  } catch (error) {
    console.error("Error deleting contact message:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Internal server error",
        message: error.message,
      },
      { status: 500, headers: corsHeaders },
    );
  }
}
