import { NextResponse } from "next/server";
import { isMongoConfigured, connectDB } from "@/lib/mongodb";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { isMailerConfigured } from "@/lib/mailer";

export async function GET() {
  let mongoConnected = false;
  if (isMongoConfigured()) {
    try {
      const conn = await connectDB();
      mongoConnected = Boolean(conn);
    } catch {
      mongoConnected = false;
    }
  }

  return NextResponse.json({
    mongodb: { configured: isMongoConfigured(), connected: mongoConnected },
    cloudinary: { configured: isCloudinaryConfigured() },
    gmailSmtp: { configured: isMailerConfigured() },
  });
}
