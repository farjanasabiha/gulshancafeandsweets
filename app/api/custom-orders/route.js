import { NextResponse } from 'next/server';
import { customOrdersStore } from './store';
import nodemailer from 'nodemailer';

export async function GET() {
  return NextResponse.json({
    ok: true,
    orders: customOrdersStore.orders.slice().reverse()
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const required = ['items', 'guestNumber', 'date', 'customerName', 'phone', 'email', 'address'];
    for (const f of required) {
      if (!body[f] || String(body[f]).trim().length === 0) {
        return NextResponse.json({ error: `Missing field: ${f}` }, { status: 400 });
      }
    }
    const id = `CO-${Date.now()}`;
    const order = {
      id,
      ...body,
      status: 'NEW',
      createdAt: new Date().toISOString()
    };
    customOrdersStore.orders.push(order);

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      try {
        const transporter = nodemailer.createTransport({
          host: process.env.SMTP_HOST,
          port: Number(process.env.SMTP_PORT || 587),
          secure: false,
          auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
          }
        });
        await transporter.sendMail({
          from: `"Gulshan Cafe" <${process.env.SMTP_USER}>`,
          to: process.env.NOTIFY_EMAIL || process.env.SMTP_USER,
          subject: `New Custom Order: ${id}`,
          text: `New custom order submitted:\n${JSON.stringify(order, null, 2)}`
        });
      } catch (e) {
        // ignore mail errors
      }
    }

    return NextResponse.json({ ok: true, order });
  } catch (e) {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 });
  }
}
