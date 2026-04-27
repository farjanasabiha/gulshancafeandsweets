'use client';

import React, { forwardRef } from 'react';

const PrintReceipt = forwardRef(({ order, orderType = 'online' }, ref) => {
  if (!order) return null;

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
        return orderType?.toUpperCase() || 'ORDER';
    }
  };

  return (
    <div ref={ref} className="print-receipt" style={{ display: 'none' }}>
      <style jsx>{`
        @media print {
          .print-receipt {
            display: block !important;
            width: 80mm;
            max-width: 80mm;
            margin: 0 auto;
            padding: 10px;
            font-family: 'Courier New', monospace;
            font-size: 12px;
            line-height: 1.4;
            color: #000;
            background: #fff;
          }
          
          .receipt-header {
            text-align: center;
            border-bottom: 2px dashed #000;
            padding-bottom: 10px;
            margin-bottom: 10px;
          }
          
          .receipt-logo {
            font-size: 20px;
            font-weight: bold;
            margin-bottom: 5px;
          }
          
          .receipt-info {
            font-size: 10px;
          }
          
          .order-type-badge {
            display: inline-block;
            padding: 4px 12px;
            margin: 10px 0;
            font-size: 14px;
            font-weight: bold;
            border: 2px solid #000;
            border-radius: 4px;
          }
          
          .receipt-section {
            margin: 10px 0;
            padding: 10px 0;
            border-bottom: 1px dashed #000;
          }
          
          .section-title {
            font-weight: bold;
            font-size: 12px;
            margin-bottom: 5px;
            text-transform: uppercase;
          }
          
          .receipt-item {
            display: flex;
            justify-content: space-between;
            margin: 5px 0;
            font-size: 11px;
          }
          
          .item-name {
            flex: 1;
            padding-right: 10px;
          }
          
          .item-qty {
            width: 30px;
            text-align: center;
          }
          
          .item-price {
            width: 60px;
            text-align: right;
          }
          
          .receipt-totals {
            margin-top: 10px;
            padding-top: 10px;
            border-top: 2px dashed #000;
          }
          
          .total-row {
            display: flex;
            justify-content: space-between;
            margin: 3px 0;
            font-size: 11px;
          }
          
          .total-row.grand-total {
            font-size: 14px;
            font-weight: bold;
            margin-top: 8px;
            padding-top: 8px;
            border-top: 1px solid #000;
          }
          
          .receipt-footer {
            text-align: center;
            margin-top: 15px;
            padding-top: 15px;
            border-top: 2px dashed #000;
            font-size: 10px;
          }
          
          .thank-you {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          
          .receipt-barcode {
            margin: 10px 0;
            text-align: center;
            font-family: 'Libre Barcode 39', cursive;
            font-size: 40px;
          }
          
          .order-number-large {
            font-size: 16px;
            font-weight: bold;
            margin: 5px 0;
          }
          
          .table-number {
            font-size: 24px;
            font-weight: bold;
            padding: 5px 15px;
            border: 3px solid #000;
            display: inline-block;
            margin: 10px 0;
          }
        }
      `}</style>

      {/* Receipt Content */}
      <div className="receipt-header">
        <div className="receipt-logo">🍽️ GULSHAN CAFE</div>
        <div className="receipt-logo" style={{ fontSize: '14px' }}>& SWEETS</div>
        <div className="receipt-info">
          <p>315 Central Ave</p>
          <p>Albany, NY 12206</p>
          <p>Tel: +1 518-907-4001</p>
        </div>
        <div className="order-type-badge">{getOrderTypeLabel()}</div>
      </div>

      {/* Order Info */}
      <div className="receipt-section">
        <div className="order-number-large">
          Order: {order.orderNumber || `#${order.id?.substring(0, 8)}`}
        </div>
        <p style={{ fontSize: '10px' }}>{formatDate(order.createdAt)}</p>
        
        {order.orderType === 'DINE_IN' && order.tableNumber && (
          <div style={{ textAlign: 'center', marginTop: '10px' }}>
            <span className="table-number">Table {order.tableNumber}</span>
          </div>
        )}
      </div>

      {/* Customer Info */}
      {order.customer && (
        <div className="receipt-section">
          <div className="section-title">Customer</div>
          <p>{order.customer.name || order.customer.fullName}</p>
          {order.customer.phone && <p>Tel: {order.customer.phone}</p>}
          {order.customer.email && <p style={{ fontSize: '9px' }}>{order.customer.email}</p>}
        </div>
      )}

      {/* Delivery Address */}
      {order.orderType === 'DELIVERY' && order.deliveryAddress && (
        <div className="receipt-section">
          <div className="section-title">Delivery Address</div>
          <p>{order.deliveryAddress.street}</p>
          {order.deliveryAddress.apartment && <p>{order.deliveryAddress.apartment}</p>}
          <p>
            {order.deliveryAddress.city}, {order.deliveryAddress.state} {order.deliveryAddress.zipCode}
          </p>
        </div>
      )}

      {/* Order Items */}
      <div className="receipt-section">
        <div className="section-title">Order Items</div>
        <div className="receipt-item" style={{ fontWeight: 'bold', borderBottom: '1px solid #000', paddingBottom: '5px' }}>
          <span className="item-name">Item</span>
          <span className="item-qty">Qty</span>
          <span className="item-price">Price</span>
        </div>
        {order.items?.map((item, index) => (
          <div key={index} className="receipt-item">
            <span className="item-name">{item.name}</span>
            <span className="item-qty">x{item.quantity}</span>
            <span className="item-price">${(item.price * item.quantity).toFixed(2)}</span>
          </div>
        ))}
      </div>

      {/* Totals */}
      <div className="receipt-totals">
        <div className="total-row">
          <span>Subtotal:</span>
          <span>${order.subtotal?.toFixed(2) || '0.00'}</span>
        </div>
        {order.deliveryFee > 0 && (
          <div className="total-row">
            <span>Delivery Fee:</span>
            <span>${order.deliveryFee?.toFixed(2)}</span>
          </div>
        )}
        {order.tax > 0 && (
          <div className="total-row">
            <span>Tax:</span>
            <span>${order.tax?.toFixed(2)}</span>
          </div>
        )}
        {order.discountAmount > 0 && (
          <div className="total-row">
            <span>Discount:</span>
            <span>-${order.discountAmount?.toFixed(2)}</span>
          </div>
        )}
        {order.tip > 0 && (
          <div className="total-row">
            <span>Tip:</span>
            <span>${order.tip?.toFixed(2)}</span>
          </div>
        )}
        <div className="total-row grand-total">
          <span>TOTAL:</span>
          <span>${order.total?.toFixed(2) || '0.00'}</span>
        </div>
      </div>

      {/* Payment Info */}
      <div className="receipt-section">
        <div className="section-title">Payment</div>
        <div className="total-row">
          <span>Method:</span>
          <span>{order.paymentMethod || 'CARD'}</span>
        </div>
        <div className="total-row">
          <span>Status:</span>
          <span>{order.paymentStatus || 'PAID'}</span>
        </div>
      </div>

      {/* Special Notes */}
      {order.specialNotes && (
        <div className="receipt-section">
          <div className="section-title">Special Notes</div>
          <p style={{ fontSize: '10px', fontStyle: 'italic' }}>{order.specialNotes}</p>
        </div>
      )}

      {/* Footer */}
      <div className="receipt-footer">
        <div className="thank-you">Thank You!</div>
        <p>We appreciate your business</p>
        <p>Please visit us again</p>
        <p style={{ marginTop: '10px' }}>www.gulshancafeny.com</p>
        <div className="receipt-barcode">
          *{order.orderNumber || order.id?.substring(0, 8)}*
        </div>
      </div>
    </div>
  );
});

PrintReceipt.displayName = 'PrintReceipt';

export default PrintReceipt;

