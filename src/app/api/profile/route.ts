import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, hashPassword, comparePassword } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";

export async function PUT(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({ error: "MongoDB not configured" }, { status: 503 });
    }

    const body = await req.json();
    const user = await User.findById(session.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Wishlist toggle action
    if (body.toggleWishlistSlug) {
      const slug = String(body.toggleWishlistSlug);
      const exists = user.wishlist.includes(slug);
      user.wishlist = exists
        ? user.wishlist.filter((s) => s !== slug)
        : [...user.wishlist, slug];
      await user.save();
      return NextResponse.json({ wishlist: user.wishlist });
    }

    // Password change action
    if (body.currentPassword && body.newPassword) {
      const ok = await comparePassword(String(body.currentPassword), user.passwordHash);
      if (!ok) {
        return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
      }
      if (String(body.newPassword).length < 6) {
        return NextResponse.json(
          { error: "New password must be at least 6 characters." },
          { status: 400 }
        );
      }
      user.passwordHash = await hashPassword(String(body.newPassword));
      await user.save();
      return NextResponse.json({ message: "Password updated successfully." });
    }

    // Profile & address update
    if (body.name) user.name = String(body.name).trim();
    if (body.phone !== undefined) user.phone = String(body.phone).trim();
    if (body.shippingAddress) {
      user.shippingAddress = {
        street: String(body.shippingAddress.street || "").trim(),
        city: String(body.shippingAddress.city || "").trim(),
        state: String(body.shippingAddress.state || "").trim(),
        zipCode: String(body.shippingAddress.zipCode || "").trim(),
        country: String(body.shippingAddress.country || "").trim(),
      };
    }

    await user.save();

    return NextResponse.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        shippingAddress: user.shippingAddress,
        wishlist: user.wishlist,
      },
    });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "Failed to update profile." }, { status: 500 });
  }
}
