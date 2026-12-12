import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { ensureSeeded, INITIAL_PRODUCTS } from "@/lib/seed-data";
import { Product } from "@/models/Product";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category") || "";
    const search = searchParams.get("search") || "";
    const featured = searchParams.get("featured");
    const bestSeller = searchParams.get("bestSeller");
    const sort = searchParams.get("sort") || "newest";

    const conn = await connectDB();
    if (!conn) {
      // Fallback to in-memory catalog when MONGODB_URI is not yet set
      let items = INITIAL_PRODUCTS.map((p, idx) => ({ ...p, _id: `demo-${idx + 1}` }));
      if (category && category !== "All") {
        items = items.filter((p) => p.category.toLowerCase() === category.toLowerCase());
      }
      if (featured === "true") items = items.filter((p) => p.featured);
      if (bestSeller === "true") items = items.filter((p) => p.bestSeller);
      if (search) {
        const q = search.toLowerCase();
        items = items.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.fabric.toLowerCase().includes(q) ||
            p.category.toLowerCase().includes(q)
        );
      }
      if (sort === "price-asc") items.sort((a, b) => a.price - b.price);
      if (sort === "price-desc") items.sort((a, b) => b.price - a.price);
      return NextResponse.json({ products: items, demoMode: true });
    }

    await ensureSeeded();

    const query: Record<string, unknown> = {};
    if (category && category !== "All") {
      query.category = category;
    }
    if (featured === "true") query.featured = true;
    if (bestSeller === "true") query.bestSeller = true;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { fabric: { $regex: search, $options: "i" } },
        { category: { $regex: search, $options: "i" } },
        { color: { $regex: search, $options: "i" } },
      ];
    }

    let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
    if (sort === "price-asc") sortObj = { price: 1 };
    if (sort === "price-desc") sortObj = { price: -1 };

    const products = await Product.find(query).sort(sortObj).lean();
    return NextResponse.json({ products, demoMode: false });
  } catch (error) {
    console.error("Products GET error:", error);
    return NextResponse.json({ error: "Failed to load products." }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session || session.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({ error: "MongoDB not configured." }, { status: 503 });
    }

    const body = await req.json();
    const name = String(body.name || "").trim();
    if (!name || !body.price || !body.category) {
      return NextResponse.json(
        { error: "Name, price, and category are required." },
        { status: 400 }
      );
    }

    const baseSlug = name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

    const product = await Product.create({
      name,
      slug,
      description: String(body.description || "Authentic Pakistani luxury couture."),
      price: Number(body.price),
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : undefined,
      category: String(body.category),
      fabric: String(body.fabric || "Pure Chiffon"),
      color: String(body.color || "Champagne Gold"),
      sizes: Array.isArray(body.sizes) && body.sizes.length > 0
        ? body.sizes
        : ["XS", "S", "M", "L", "XL", "Unstitched"],
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : ["https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=900&q=80"],
      stock: Number(body.stock ?? 15),
      featured: Boolean(body.featured),
      bestSeller: Boolean(body.bestSeller),
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Product POST error:", error);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
