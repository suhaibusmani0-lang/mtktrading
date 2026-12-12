import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { sendOrderConfirmationEmail } from "@/lib/mailer";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({ orders: [], demoMode: true });
    }

    const query =
      session.role === "admin"
        ? {}
        : { $or: [{ userId: session.userId }, { customerEmail: session.email }] };

    const orders = await Order.find(query).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Orders GET error:", error);
    return NextResponse.json({ error: "Failed to load orders." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { error: "MongoDB is not configured. Add MONGODB_URI to .env.local to place live orders." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const items = Array.isArray(body.items) ? body.items : [];
    if (items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const customerName = String(body.customerName || "").trim();
    const customerEmail = String(body.customerEmail || "").trim().toLowerCase();
    const customerPhone = String(body.customerPhone || "").trim();
    const shippingAddress = body.shippingAddress || {};

    if (
      !customerName ||
      !customerEmail ||
      !customerPhone ||
      !shippingAddress.street ||
      !shippingAddress.city ||
      !shippingAddress.state ||
      !shippingAddress.zipCode
    ) {
      return NextResponse.json(
        { error: "Please complete all required customer and shipping address fields." },
        { status: 400 }
      );
    }

    const subtotal = items.reduce(
      (sum: number, item: { price: number; quantity: number }) =>
        sum + Number(item.price) * Number(item.quantity),
      0
    );

    const promoCode = String(body.promoCode || "").trim().toUpperCase();
    const discount = promoCode === "MKT10" ? Number((subtotal * 0.1).toFixed(2)) : 0;
    const afterDiscount = subtotal - discount;
    const shippingCost = afterDiscount >= 200 ? 0 : 15;
    const total = Number((afterDiscount + shippingCost).toFixed(2));

    const orderNumber = `MKT-${Date.now().toString().slice(-6)}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const order = await Order.create({
      orderNumber,
      userId: session?.userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress: {
        street: String(shippingAddress.street),
        city: String(shippingAddress.city),
        state: String(shippingAddress.state),
        zipCode: String(shippingAddress.zipCode),
        country: String(shippingAddress.country || "").trim(),
      },
      items,
      promoCode,
      subtotal,
      discount,
      shippingCost,
      total,
      paymentMethod: body.paymentMethod || "Card",
      paymentStatus: body.paymentMethod === "Cash on Delivery" ? "Pending" : "Paid",
      status: "Processing",
    });

    // Decrement product stock safely
    for (const item of items) {
      if (item.slug) {
        await Product.findOneAndUpdate(
          { slug: item.slug, stock: { $gte: item.quantity } },
          { $inc: { stock: -Number(item.quantity) } }
        ).catch(() => {});
      }
    }

    // Send Gmail SMTP order confirmation
    const emailRes = await sendOrderConfirmationEmail({
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerEmail: order.customerEmail,
      items: order.items,
      subtotal: order.subtotal,
      discount: order.discount,
      shippingCost: order.shippingCost,
      total: order.total,
      status: order.status,
      shippingAddress: order.shippingAddress,
    });

    return NextResponse.json(
      { order, emailSent: emailRes.sent },
      { status: 201 }
    );
  } catch (error) {
    console.error("Order POST error:", error);
    return NextResponse.json({ error: "Failed to place order." }, { status: 500 });
  }
}
