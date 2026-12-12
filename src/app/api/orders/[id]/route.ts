import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { Order } from "@/models/Order";
import { sendOrderStatusEmail } from "@/lib/mailer";

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const conn = await connectDB();
    if (!conn) return NextResponse.json({ error: "MongoDB not configured." }, { status: 503 });

    const { id } = await params;
    const body = await req.json();

    const update: Record<string, string> = {};
    if (body.status) update.status = String(body.status);
    if (body.trackingNumber !== undefined) update.trackingNumber = String(body.trackingNumber);

    const order = await Order.findByIdAndUpdate(id, update, { new: true });
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (body.status) {
      sendOrderStatusEmail({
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
      }).catch(() => {});
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
