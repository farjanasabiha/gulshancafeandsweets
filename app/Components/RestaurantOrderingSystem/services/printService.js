/**
 * Print Service for Gulshan Cafe & Sweets
 * Handles automatic receipt printing for orders
 */

import toast from 'react-hot-toast';
// Store print settings in localStorage
const PRINT_SETTINGS_KEY = 'gulshan_print_settings';

// Default print settings
const defaultSettings = {
  autoPrint: true,
  printOnDineIn: true,
  printOnOnline: true,
  printOnPickup: true,
  printOnDelivery: true,
  showPrintDialog: true, // If false, uses silent print (requires browser permission)
};

/**
 * Get current print settings
 */
export const getPrintSettings = () => {
  if (typeof window === 'undefined') return defaultSettings;
  
  try {
    const stored = localStorage.getItem(PRINT_SETTINGS_KEY);
    return stored ? { ...defaultSettings, ...JSON.parse(stored) } : defaultSettings;
  } catch {
    return defaultSettings;
  }
};

/**
 * Save print settings
 */
export const savePrintSettings = (settings) => {
  if (typeof window === 'undefined') return;
  
  try {
    localStorage.setItem(PRINT_SETTINGS_KEY, JSON.stringify({ ...defaultSettings, ...settings }));
  } catch (error) {
    console.error('Failed to save print settings:', error);
  }
};

/**
 * Check if printing should be triggered for this order type
 */
export const shouldPrintOrder = (orderType) => {
  const settings = getPrintSettings();
  
  if (!settings.autoPrint) return false;
  
  switch (orderType?.toUpperCase()) {
    case 'DINE_IN':
      return settings.printOnDineIn;
    case 'DELIVERY':
      return settings.printOnDelivery;
    case 'PICKUP':
      return settings.printOnPickup;
    case 'ONLINE':
      return settings.printOnOnline;
    default:
      return true;
  }
};

/**
 * Generate receipt HTML for printing
 */
export const generateReceiptHTML = (order) => {
  const formatDate = (dateString) => {
    const date = new Date(dateString || Date.now());
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getOrderTypeLabel = () => {
    switch (order.orderType?.toUpperCase()) {
      case 'DINE_IN':
        return 'DINE-IN';
      case 'DELIVERY':
        return 'DELIVERY';
      case 'PICKUP':
        return 'PICKUP';
      default:
        return 'ORDER';
    }
  };

  const itemsHTML = order.items?.map(item => `
    <tr>
      <td style="padding: 3px 0; text-align: left;">${item.name}</td>
      <td style="padding: 3px 0; text-align: center;">x${item.quantity}</td>
      <td style="padding: 3px 0; text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
    </tr>
  `).join('') || '';

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Receipt - ${order.orderNumber || order.id}</title>
      <style>
        @page {
          size: 80mm auto;
          margin: 0;
        }
        body {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          line-height: 1.4;
          color: #000;
          background: #fff;
          margin: 0;
          padding: 10px;
          width: 76mm;
        }
        .header {
          text-align: center;
          border-bottom: 2px dashed #000;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }
        .logo {
          font-size: 18px;
          font-weight: bold;
        }
        .info {
          font-size: 10px;
        }
        .badge {
          display: inline-block;
          padding: 4px 12px;
          margin: 8px 0;
          font-size: 14px;
          font-weight: bold;
          border: 2px solid #000;
        }
        .section {
          margin: 8px 0;
          padding: 8px 0;
          border-bottom: 1px dashed #000;
        }
        .section-title {
          font-weight: bold;
          font-size: 11px;
          margin-bottom: 4px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
        }
        .totals {
          margin-top: 8px;
          padding-top: 8px;
          border-top: 2px dashed #000;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          margin: 2px 0;
          font-size: 11px;
        }
        .grand-total {
          font-size: 14px;
          font-weight: bold;
          margin-top: 6px;
          padding-top: 6px;
          border-top: 1px solid #000;
        }
        .footer {
          text-align: center;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 2px dashed #000;
          font-size: 10px;
        }
        .thank-you {
          font-size: 14px;
          font-weight: bold;
          margin-bottom: 8px;
        }
        .table-number {
          font-size: 20px;
          font-weight: bold;
          padding: 4px 12px;
          border: 3px solid #000;
          display: inline-block;
          margin: 8px 0;
        }
        .order-number {
          font-size: 14px;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="logo">🍽️ GULSHAN CAFE</div>
        <div style="font-size: 12px; font-weight: bold;">& SWEETS</div>
        <div class="info">
          <p style="margin: 2px 0;">315 Central Ave</p>
          <p style="margin: 2px 0;">Albany, NY 12206</p>
          <p style="margin: 2px 0;">Tel: +1 518-907-4001</p>
        </div>
        <div class="badge">${getOrderTypeLabel()}</div>
      </div>

      <div class="section">
        <div class="order-number">Order: ${order.orderNumber || '#' + (order.id?.substring(0, 8) || 'N/A')}</div>
        <p style="font-size: 10px; margin: 4px 0;">${formatDate(order.createdAt)}</p>
        ${order.orderType === 'DINE_IN' && order.tableNumber ? `
          <div style="text-align: center;">
            <span class="table-number">Table ${order.tableNumber}</span>
          </div>
        ` : ''}
      </div>

      ${order.customer ? `
        <div class="section">
          <div class="section-title">CUSTOMER</div>
          <p style="margin: 2px 0;">${order.customer.name || order.customer.fullName || 'N/A'}</p>
          ${order.customer.phone ? `<p style="margin: 2px 0;">Tel: ${order.customer.phone}</p>` : ''}
          ${order.customer.email ? `<p style="margin: 2px 0; font-size: 9px;">${order.customer.email}</p>` : ''}
        </div>
      ` : ''}

      ${order.orderType === 'DELIVERY' && order.deliveryAddress ? `
        <div class="section">
          <div class="section-title">DELIVERY ADDRESS</div>
          <p style="margin: 2px 0;">${order.deliveryAddress.street || ''}</p>
          ${order.deliveryAddress.apartment ? `<p style="margin: 2px 0;">${order.deliveryAddress.apartment}</p>` : ''}
          <p style="margin: 2px 0;">${order.deliveryAddress.city || ''}, ${order.deliveryAddress.state || ''} ${order.deliveryAddress.zipCode || ''}</p>
        </div>
      ` : ''}

      <div class="section">
        <div class="section-title">ORDER ITEMS</div>
        <table>
          <tr style="border-bottom: 1px solid #000;">
            <th style="text-align: left; padding: 3px 0;">Item</th>
            <th style="text-align: center; padding: 3px 0;">Qty</th>
            <th style="text-align: right; padding: 3px 0;">Price</th>
          </tr>
          ${itemsHTML}
        </table>
      </div>

      <div class="totals">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>$${order.subtotal?.toFixed(2) || '0.00'}</span>
        </div>
        ${order.deliveryFee > 0 ? `
          <div class="total-row">
            <span>Delivery Fee:</span>
            <span>$${order.deliveryFee?.toFixed(2)}</span>
          </div>
        ` : ''}
        ${order.tax > 0 ? `
          <div class="total-row">
            <span>Tax:</span>
            <span>$${order.tax?.toFixed(2)}</span>
          </div>
        ` : ''}
        ${order.discountAmount > 0 ? `
          <div class="total-row">
            <span>Discount:</span>
            <span>-$${order.discountAmount?.toFixed(2)}</span>
          </div>
        ` : ''}
        <div class="total-row grand-total">
          <span>TOTAL:</span>
          <span>$${order.total?.toFixed(2) || '0.00'}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">PAYMENT</div>
        <div class="total-row">
          <span>Method:</span>
          <span>${order.paymentMethod || 'CARD'}</span>
        </div>
        <div class="total-row">
          <span>Status:</span>
          <span>${order.paymentStatus || 'PAID'}</span>
        </div>
      </div>

      ${order.specialNotes ? `
        <div class="section">
          <div class="section-title">SPECIAL NOTES</div>
          <p style="font-size: 10px; font-style: italic;">${order.specialNotes}</p>
        </div>
      ` : ''}

      <div class="footer">
        <div class="thank-you">Thank You!</div>
        <p>We appreciate your business</p>
        <p>Please visit us again</p>
        <p style="margin-top: 8px;">www.gulshancafe.com</p>
      </div>
    </body>
    </html>
  `;
};

/**
 * Print order receipt
 * Opens a new window with the receipt and triggers print
 */
export const printReceipt = (order) => {
  if (!order) {
    console.error('No order data provided for printing');
    return false;
  }

  try {
    const receiptHTML = generateReceiptHTML(order);
    
    // Create a new window for printing
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    
    if (!printWindow) {
      toast.error('Please allow pop-ups to print receipts');
      return false;
    }

    // Write the receipt HTML
    printWindow.document.write(receiptHTML);
    printWindow.document.close();

    // Wait for content to load, then print
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
        
        // Close the window after printing (optional)
        // Uncomment the line below if you want to auto-close
        // printWindow.close();
      }, 250);
    };

    return true;
  } catch (error) {
    console.error('Error printing receipt:', error);
    return false;
  }
};

/**
 * Auto-print order if settings allow
 */
export const autoPrintOrder = (order) => {
  if (!order) return false;
  
  const shouldPrint = shouldPrintOrder(order.orderType);
  
  if (shouldPrint) {
    // Small delay to ensure UI has updated
    setTimeout(() => {
      printReceipt(order);
    }, 1000);
    return true;
  }
  
  return false;
};

/**
 * Print kitchen ticket (simplified version for kitchen)
 */
export const printKitchenTicket = (order) => {
  if (!order) return false;

  const formatDate = (dateString) => {
    const date = new Date(dateString || Date.now());
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const itemsHTML = order.items?.map(item => `
    <div style="padding: 8px 0; border-bottom: 1px dashed #000;">
      <div style="font-size: 16px; font-weight: bold;">${item.quantity}x ${item.name}</div>
      ${item.customizations?.length ? `<div style="font-size: 12px; color: #666; margin-top: 4px;">  → ${item.customizations.join(', ')}</div>` : ''}
    </div>
  `).join('') || '';

  const kitchenHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>Kitchen - ${order.orderNumber}</title>
      <style>
        @page { size: 80mm auto; margin: 0; }
        body {
          font-family: 'Courier New', monospace;
          font-size: 14px;
          color: #000;
          background: #fff;
          margin: 0;
          padding: 10px;
          width: 76mm;
        }
        .header {
          text-align: center;
          border-bottom: 3px solid #000;
          padding-bottom: 10px;
          margin-bottom: 10px;
        }
        .order-type {
          font-size: 24px;
          font-weight: bold;
          padding: 5px;
          border: 3px solid #000;
          margin: 10px 0;
        }
        .table-info {
          font-size: 32px;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="order-type">${order.orderType === 'DINE_IN' ? 'DINE-IN' : order.orderType || 'ORDER'}</div>
        ${order.tableNumber ? `<div class="table-info">TABLE ${order.tableNumber}</div>` : ''}
        <div style="font-size: 18px; font-weight: bold; margin-top: 10px;">
          ${order.orderNumber || '#' + (order.id?.substring(0, 8) || 'N/A')}
        </div>
        <div style="font-size: 14px;">${formatDate(order.createdAt)}</div>
      </div>

      <div style="margin: 10px 0;">
        ${itemsHTML}
      </div>

      ${order.specialNotes ? `
        <div style="margin-top: 15px; padding: 10px; border: 2px solid #000; background: #f0f0f0;">
          <strong>NOTES:</strong><br/>
          ${order.specialNotes}
        </div>
      ` : ''}

      <div style="text-align: center; margin-top: 20px; padding-top: 10px; border-top: 3px solid #000;">
        <strong>${order.customer?.name || 'Guest'}</strong>
      </div>
    </body>
    </html>
  `;

  try {
    const printWindow = window.open('', '_blank', 'width=400,height=600');
    if (!printWindow) {
      toast.error('Please allow pop-ups to print kitchen tickets');
      return false;
    }

    printWindow.document.write(kitchenHTML);
    printWindow.document.close();

    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.focus();
        printWindow.print();
      }, 250);
    };

    return true;
  } catch (error) {
    console.error('Error printing kitchen ticket:', error);
    return false;
  }
};

const printService = {
  printReceipt,
  autoPrintOrder,
  printKitchenTicket,
  getPrintSettings,
  savePrintSettings,
  shouldPrintOrder,
  generateReceiptHTML,
};

export default printService;
