import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { hashPassword, signSessionToken, SESSION_COOKIE_NAME } from "@/lib/auth";
import { sendWelcomeEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { error: "MongoDB is not configured. Please add MONGODB_URI to .env.local." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const phone = String(body.phone || "").trim();

    if (!name || !email || password.length < 6) {
      return NextResponse.json(
        { error: "Please provide name, valid email, and password (min 6 characters)." },
        { status: 400 }
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);
    const adminEmail = (process.env.ADMIN_EMAIL || "admin@mkttrading.com").toLowerCase();
    const role = email === adminEmail ? "admin" : "customer";

    const user = await User.create({
      name,
      email,
      passwordHash,
      role,
      phone,
      shippingAddress: {
        street: body.street || "",
        city: body.city || "",
        state: body.state || "",
        zipCode: body.zipCode || "",
        country: String(body.country || "").trim(),
      },
    });

    const token = await signSessionToken({
      userId: String(user._id),
      email: user.email,
      name: user.name,
      role: user.role,
    });

    // Fire welcome email asynchronously (never block signup if SMTP is unconfigured)
    sendWelcomeEmail(user.email, user.name).catch(() => {});

    const res = NextResponse.json(
      {
        user: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          phone: user.phone,
          shippingAddress: user.shippingAddress,
          wishlist: user.wishlist,
        },
      },
      { status: 201 }
    );

    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
