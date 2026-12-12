import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { INITIAL_PRODUCTS } from "@/lib/seed-data";
import { Product } from "@/models/Product";
import { getSessionUser } from "@/lib/auth";
import mongoose from "mongoose";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const conn = await connectDB();

    if (!conn) {
      const found = INITIAL_PRODUCTS.find((p, idx) => p.slug === id || `demo-${idx + 1}` === id);
      if (!found) return NextResponse.json({ error: "Product not found" }, { status: 404 });
      return NextResponse.json({ product: { ...found, _id: id, reviews: [] }, demoMode: true });
    }

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id }] }
      : { slug: id };

    const product = await Product.findOne(query).lean();
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Product GET error:", error);
    return NextResponse.json({ error: "Failed to load product." }, { status: 500 });
  }
}

export async function PUT(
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
    const product = await Product.findByIdAndUpdate(id, body, { new: true });
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Product PUT error:", error);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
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
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Product DELETE error:", error);
    return NextResponse.json({ error: "Failed to delete product." }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json({ error: "Please log in to leave a review." }, { status: 401 });
    }

    const conn = await connectDB();
    if (!conn) return NextResponse.json({ error: "MongoDB not configured." }, { status: 503 });

    const { id } = await params;
    const body = await req.json();
    const rating = Math.min(5, Math.max(1, Number(body.rating || 5)));
    const comment = String(body.comment || "").trim();

    if (!comment) {
      return NextResponse.json({ error: "Please write a review comment." }, { status: 400 });
    }

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ _id: id }, { slug: id }] }
      : { slug: id };

    const product = await Product.findOne(query);
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    product.reviews.unshift({
      userId: session.userId,
      userName: session.name,
      rating,
      comment,
      createdAt: new Date(),
    });
    product.numReviews = product.reviews.length;
    product.rating = Number(
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.numReviews).toFixed(1)
    );
    await product.save();

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Review POST error:", error);
    return NextResponse.json({ error: "Failed to submit review." }, { status: 500 });
  }
}
