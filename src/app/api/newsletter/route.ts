import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Subscriber } from "@/models/Subscriber";
import { sendEmail } from "@/lib/mailer";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = String(body.email || "").trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const conn = await connectDB();
    if (conn) {
      await Subscriber.findOneAndUpdate(
        { email },
        { email },
        { upsert: true, new: true }
      );
    }

    await sendEmail({
      to: email,
      subject: "MKT Trading — You're on the VIP Couture List",
      html: `<h2 style="font-family:Georgia,serif;color:#141210;">Welcome to the MKT Trading Inner Circle</h2>
      <p>You'll be the first to know about our upcoming Pakistani Bridal, Luxury Chiffon, and Lawn Pret drops.</p>
      <p>Enjoy <strong>10% off</strong> your next order with code <strong style="color:#B8860B;">MKT10</strong>.</p>`,
    }).catch(() => {});

    return NextResponse.json({ message: "Subscribed successfully!" });
  } catch (error) {
    console.error("Newsletter error:", error);
    return NextResponse.json({ error: "Subscription failed." }, { status: 500 });
  }
}
