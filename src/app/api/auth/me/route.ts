import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json({ user: null });
  }

  const conn = await connectDB();
  if (!conn) {
    return NextResponse.json({ user: session });
  }

  const user = await User.findById(session.userId).select("-passwordHash").lean();
  if (!user) {
    return NextResponse.json({ user: null });
  }

  return NextResponse.json({
    user: {
      id: String(user._id),
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      shippingAddress: user.shippingAddress,
      wishlist: user.wishlist || [],
      createdAt: user.createdAt,
    },
  });
}
