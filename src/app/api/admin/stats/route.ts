import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getSessionUser } from "@/lib/auth";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { User } from "@/models/User";

export async function GET() {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({
        demoMode: true,
        stats: { totalRevenue: 0, totalOrders: 0, totalProducts: 8, totalCustomers: 0 },
        users: [],
      });
    }

    const [orders, totalProducts, totalCustomers, users] = await Promise.all([
      Order.find().select("total status").lean(),
      Product.countDocuments(),
      User.countDocuments({ role: "customer" }),
      User.find().select("name email role phone createdAt").sort({ createdAt: -1 }).limit(20).lean(),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status !== "Cancelled")
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    return NextResponse.json({
      demoMode: false,
      stats: {
        totalRevenue,
        totalOrders: orders.length,
        totalProducts,
        totalCustomers,
      },
      users,
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ error: "Failed to load admin stats." }, { status: 500 });
  }
}
