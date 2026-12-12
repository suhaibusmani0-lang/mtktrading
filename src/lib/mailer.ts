import nodemailer from "nodemailer";

export function isMailerConfigured(): boolean {
  return Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  });
}

function wrapLuxuryEmail(title: string, bodyHtml: string): string {
  return `
  <!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>${title}</title>
    </head>
    <body style="margin:0;padding:0;background-color:#FAF8F4;font-family:'Georgia',serif;color:#1A1714;">
      <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
        <tr>
          <td align="center">
            <table width="600" cellpadding="0" cellspacing="0" style="background-color:#FFFFFF;border:1px solid #E5DEC9;border-radius:8px;overflow:hidden;">
              <tr>
                <td align="center" style="background-color:#141210;padding:28px 24px;border-bottom:2px solid #C5A059;">
                  <h1 style="margin:0;font-size:26px;letter-spacing:4px;color:#C5A059;font-weight:normal;">MKT TRADING</h1>
                  <p style="margin:6px 0 0;font-size:11px;letter-spacing:2.5px;color:#E5DEC9;text-transform:uppercase;">Pakistani Couture &amp; Ladies' Apparel</p>
                </td>
              </tr>
              <tr>
                <td style="padding:32px 28px;font-family:Arial,sans-serif;font-size:15px;line-height:1.65;color:#2D2926;">
                  ${bodyHtml}
                </td>
              </tr>
              <tr>
                <td align="center" style="background-color:#FAF8F4;padding:20px 24px;border-top:1px solid #E5DEC9;font-family:Arial,sans-serif;font-size:12px;color:#7A7167;">
                  <p style="margin:0;">MKT Trading • Luxury Pakistani Couture</p>
                  <p style="margin:4px 0 0;">Authentic Pakistani Suits, Bridal Formals &amp; Luxury Pret</p>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
  </html>`;
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!isMailerConfigured()) {
    console.info(`[Mailer skipped - Gmail SMTP not configured] To: ${to} | Subject: ${subject}`);
    return { sent: false, skipped: true };
  }

  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: `"MKT Trading" <${process.env.GMAIL_USER}>`,
      to,
      subject,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("Gmail SMTP send error:", err);
    return {
      sent: false,
      error: err instanceof Error ? err.message : "Failed to send email",
    };
  }
}

export async function sendWelcomeEmail(to: string, name: string) {
  const html = wrapLuxuryEmail(
    "Welcome to MKT Trading",
    `
    <h2 style="font-family:Georgia,serif;color:#141210;margin-top:0;">Welcome to MKT Trading, ${name}</h2>
    <p>Thank you for creating an account with <strong>MKT Trading</strong> — your destination for authentic Pakistani designer suits, luxury lawn, chiffon formals, and handcrafted bridal couture.</p>
    <p>As a registered member, you can:</p>
    <ul style="padding-left:20px;color:#4A443E;">
      <li>Track your orders and shipping updates in real time</li>
      <li>Save your favorite Pakistani ensembles to your wishlist</li>
      <li>Enjoy faster checkout with saved US delivery addresses</li>
    </ul>
    <p style="margin-top:24px;">Use code <strong style="color:#B8860B;">MKT10</strong> at checkout for <strong>10% off</strong> your first order.</p>
    <p style="margin-top:24px;">Warm regards,<br/><strong>The MKT Trading Team</strong></p>
    `
  );

  return sendEmail({
    to,
    subject: "Welcome to MKT Trading — Luxury Pakistani Couture",
    html,
  });
}

export interface OrderEmailPayload {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    price: number;
  }>;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  status: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
}

export async function sendOrderConfirmationEmail(order: OrderEmailPayload) {
  const rows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 8px;border-bottom:1px solid #EEE8D8;">${item.name} <span style="color:#7A7167;font-size:12px;">(${item.size})</span></td>
        <td align="center" style="padding:10px 8px;border-bottom:1px solid #EEE8D8;">${item.quantity}</td>
        <td align="right" style="padding:10px 8px;border-bottom:1px solid #EEE8D8;">$${(item.price * item.quantity).toFixed(2)}</td>
      </tr>`
    )
    .join("");

  const html = wrapLuxuryEmail(
    `Order Confirmation #${order.orderNumber}`,
    `
    <h2 style="font-family:Georgia,serif;color:#141210;margin-top:0;">Thank You for Your Order, ${order.customerName}</h2>
    <p>We have received your order <strong>#${order.orderNumber}</strong> and our atelier team is preparing it with care.</p>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin:20px 0;border-collapse:collapse;font-size:14px;">
      <thead>
        <tr style="background-color:#FAF8F4;text-align:left;">
          <th style="padding:10px 8px;border-bottom:2px solid #C5A059;">Item</th>
          <th align="center" style="padding:10px 8px;border-bottom:2px solid #C5A059;">Qty</th>
          <th align="right" style="padding:10px 8px;border-bottom:2px solid #C5A059;">Amount</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
    </table>
    <table width="100%" cellpadding="0" cellspacing="0" style="font-size:14px;margin-top:12px;">
      <tr><td style="padding:4px 0;color:#6E655C;">Subtotal:</td><td align="right">$${order.subtotal.toFixed(2)}</td></tr>
      ${order.discount > 0 ? `<tr><td style="padding:4px 0;color:#2E7D32;">Discount:</td><td align="right" style="color:#2E7D32;">-$${order.discount.toFixed(2)}</td></tr>` : ""}
      <tr><td style="padding:4px 0;color:#6E655C;">Shipping:</td><td align="right">${order.shippingCost === 0 ? "FREE" : `$${order.shippingCost.toFixed(2)}`}</td></tr>
      <tr><td style="padding:10px 0;font-size:16px;font-weight:bold;border-top:1px solid #E5DEC9;">Total Paid:</td><td align="right" style="padding:10px 0;font-size:16px;font-weight:bold;border-top:1px solid #E5DEC9;color:#B8860B;">$${order.total.toFixed(2)}</td></tr>
    </table>
    <div style="margin-top:20px;padding:14px;background-color:#FAF8F4;border-left:3px solid #C5A059;font-size:13px;">
      <strong>Shipping Address:</strong><br/>
      ${order.shippingAddress.street}<br/>
      ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}<br/>
      ${order.shippingAddress.country}
    </div>
    `
  );

  return sendEmail({
    to: order.customerEmail,
    subject: `MKT Trading — Order Confirmed (#${order.orderNumber})`,
    html,
  });
}

export async function sendOrderStatusEmail(order: OrderEmailPayload) {
  const html = wrapLuxuryEmail(
    `Order #${order.orderNumber} Update`,
    `
    <h2 style="font-family:Georgia,serif;color:#141210;margin-top:0;">Order Status Update</h2>
    <p>Hello ${order.customerName},</p>
    <p>Your MKT Trading order <strong>#${order.orderNumber}</strong> has been updated to:</p>
    <p style="display:inline-block;padding:10px 18px;background-color:#141210;color:#C5A059;font-weight:bold;letter-spacing:1.5px;border-radius:4px;text-transform:uppercase;">
      ${order.status}
    </p>
    <p style="margin-top:18px;">You can view your full order details anytime in your customer profile.</p>
    `
  );

  return sendEmail({
    to: order.customerEmail,
    subject: `MKT Trading — Order #${order.orderNumber} is ${order.status}`,
    html,
  });
}
