"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DollarSign,
  Package,
  ShoppingBag,
  Users,
  Upload,
  Trash2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface HealthStatus {
  mongodb: { configured: boolean; connected: boolean };
  cloudinary: { configured: boolean };
  gmailSmtp: { configured: boolean };
}

interface AdminProduct {
  _id: string;
  name: string;
  slug: string;
  price: number;
  category: string;
  fabric: string;
  stock: number;
  images: string[];
}

interface AdminOrder {
  _id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: string;
  trackingNumber?: string;
  createdAt: string;
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, authLoading, showToast } = useStore();

  const [tab, setTab] = useState<"products" | "orders" | "customers">("products");
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });
  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [customers, setCustomers] = useState<
    Array<{ _id: string; name: string; email: string; role: string; createdAt: string }>
  >([]);

  // New Product Form
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [category, setCategory] = useState("Luxury Chiffon");
  const [fabric, setFabric] = useState("Pure Crinkle Chiffon");
  const [color, setColor] = useState("Champagne Gold");
  const [stock, setStock] = useState("15");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  const loadAll = async () => {
    const [hRes, sRes, pRes, oRes] = await Promise.all([
      fetch("/api/health"),
      fetch("/api/admin/stats"),
      fetch("/api/products"),
      fetch("/api/orders"),
    ]);

    if (hRes.ok) setHealth(await hRes.json());
    if (sRes.ok) {
      const sData = await sRes.json();
      if (sData.stats) setStats(sData.stats);
      if (sData.users) setCustomers(sData.users);
    }
    if (pRes.ok) {
      const pData = await pRes.json();
      setProducts(pData.products || []);
    }
    if (oRes.ok) {
      const oData = await oRes.json();
      setOrders(oData.orders || []);
    }
  };

  useEffect(() => {
    if (user?.role === "admin") {
      loadAll();
    }
  }, [user]);

  const handleCloudinaryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (res.ok) {
        setImageUrl(data.url);
        showToast("Image uploaded to Cloudinary!");
      } else {
        showToast(data.error || "Cloudinary upload failed.");
      }
    } finally {
      setUploading(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          price: Number(price),
          compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
          category,
          fabric,
          color,
          stock: Number(stock),
          description,
          images: imageUrl ? [imageUrl] : [],
          featured: true,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Product added to MKT Trading catalog!");
        setName("");
        setPrice("");
        setCompareAtPrice("");
        setDescription("");
        setImageUrl("");
        loadAll();
      } else {
        showToast(data.error || "Failed to create product.");
      }
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) {
      showToast("Product removed");
      loadAll();
    }
  };

  const handleOrderUpdate = async (id: string, status: string, trackingNumber?: string) => {
    const res = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, trackingNumber }),
    });
    if (res.ok) {
      showToast(`Order updated to ${status} (Gmail notification triggered)`);
      loadAll();
    }
  };

  if (authLoading || !user || user.role !== "admin") {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16 text-center text-sm text-[#6E655C]">
        Verifying admin access...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E8E0CE] pb-6">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
          MKT Trading Command Center
        </p>
        <h1 className="mt-1 font-serif text-4xl font-medium text-[#141210]">
          Admin Dashboard
        </h1>

        {/* Integration Health Strip */}
        {health && (
          <div className="mt-4 flex flex-wrap gap-3 text-xs">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                health.mongodb.connected
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {health.mongodb.connected ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              MongoDB: {health.mongodb.connected ? "Connected" : "Add MONGODB_URI in .env.local"}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                health.cloudinary.configured
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {health.cloudinary.configured ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              Cloudinary:{" "}
              {health.cloudinary.configured ? "Ready" : "Add CLOUDINARY keys in .env.local"}
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-medium ${
                health.gmailSmtp.configured
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {health.gmailSmtp.configured ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <AlertCircle className="h-3.5 w-3.5" />
              )}
              Gmail SMTP:{" "}
              {health.gmailSmtp.configured ? "Ready" : "Add GMAIL_USER & APP_PASSWORD"}
            </span>
          </div>
        )}
      </div>

      {/* KPIs */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[#E8E0CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#7A7167]">
            <span>Total Revenue</span>
            <DollarSign className="h-4 w-4 text-[#9E7B3B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#141210]">
            ${stats.totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="rounded-xl border border-[#E8E0CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#7A7167]">
            <span>Orders</span>
            <Package className="h-4 w-4 text-[#9E7B3B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#141210]">
            {stats.totalOrders}
          </p>
        </div>
        <div className="rounded-xl border border-[#E8E0CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#7A7167]">
            <span>Catalog Suits</span>
            <ShoppingBag className="h-4 w-4 text-[#9E7B3B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#141210]">
            {products.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#E8E0CE] bg-white p-5">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-[#7A7167]">
            <span>Customers</span>
            <Users className="h-4 w-4 text-[#9E7B3B]" />
          </div>
          <p className="mt-2 font-serif text-3xl font-semibold text-[#141210]">
            {stats.totalCustomers}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex gap-3">
        {(["products", "orders", "customers"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-wider ${
              tab === t
                ? "bg-[#141210] text-[#C5A059]"
                : "border border-[#E8E0CE] bg-white text-[#4A443E]"
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Products Management */}
      {tab === "products" && (
        <div className="mt-6 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleCreateProduct}
            className="space-y-4 rounded-xl border border-[#E8E0CE] bg-white p-6 lg:col-span-5"
          >
            <h2 className="font-serif text-2xl text-[#141210]">Add New Pakistani Suit</h2>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                Product Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Zarina Gold Organza Formal"
                className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Price (USD)
                </label>
                <input
                  type="number"
                  required
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Compare At ($)
                </label>
                <input
                  type="number"
                  value={compareAtPrice}
                  onChange={(e) => setCompareAtPrice(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                >
                  <option>Bridal &amp; Formals</option>
                  <option>Luxury Chiffon</option>
                  <option>Lawn Pret</option>
                  <option>Velvet Edit</option>
                  <option>Festive Pret</option>
                  <option>Unstitched 3-Piece</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Stock
                </label>
                <input
                  type="number"
                  value={stock}
                  onChange={(e) => setStock(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Fabric
                </label>
                <input
                  type="text"
                  value={fabric}
                  onChange={(e) => setFabric(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Color
                </label>
                <input
                  type="text"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                Product Image (Cloudinary Upload or URL)
              </label>
              <div className="mt-1 flex items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded border border-[#C5A059] bg-[#FAF8F4] px-3 py-2 text-xs font-semibold text-[#141210]">
                  <Upload className="h-3.5 w-3.5" />
                  {uploading ? "Uploading..." : "Upload File"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleCloudinaryUpload}
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://res.cloudinary.com/..."
                  className="flex-1 rounded border border-[#D8CEB8] px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full rounded bg-[#141210] py-3 text-xs font-semibold uppercase tracking-widest text-[#C5A059] disabled:opacity-60"
            >
              {creating ? "Publishing..." : "Publish Product"}
            </button>
          </form>

          <div className="space-y-3 lg:col-span-7">
            {products.map((p) => (
              <div
                key={p._id || p.slug}
                className="flex items-center justify-between gap-4 rounded-xl border border-[#E8E0CE] bg-white p-4"
              >
                <div className="flex items-center gap-4">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.images[0] || "/logo.png"}
                    alt={p.name}
                    className="h-16 w-14 rounded object-cover"
                  />
                  <div>
                    <h3 className="font-serif text-lg font-medium text-[#141210]">{p.name}</h3>
                    <p className="text-xs text-[#7A7167]">
                      {p.category} • {p.fabric} • Stock: {p.stock}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-[#141210]">${p.price}</span>
                  <button
                    onClick={() => handleDeleteProduct(p._id)}
                    className="rounded p-2 text-[#8B7D6B] hover:bg-red-50 hover:text-red-600"
                    title="Delete Product"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Management */}
      {tab === "orders" && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <div className="rounded-xl border border-[#E8E0CE] bg-white p-10 text-center text-sm text-[#7A7167]">
              No orders placed yet.
            </div>
          ) : (
            orders.map((order) => (
              <div
                key={order._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E8E0CE] bg-white p-5"
              >
                <div>
                  <p className="font-serif text-xl font-semibold text-[#141210]">
                    #{order.orderNumber} — {order.customerName}
                  </p>
                  <p className="text-xs text-[#7A7167]">
                    {order.customerEmail} • Total: ${order.total.toFixed(2)} •{" "}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={order.status}
                    onChange={(e) => handleOrderUpdate(order._id, e.target.value)}
                    className="rounded border border-[#D8CEB8] px-3 py-2 text-xs font-semibold"
                  >
                    <option value="Processing">Processing</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Customers */}
      {tab === "customers" && (
        <div className="mt-6 overflow-hidden rounded-xl border border-[#E8E0CE] bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[#E8E0CE] bg-[#FAF8F4] text-xs uppercase tracking-wider text-[#6E655C]">
              <tr>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Role</th>
                <th className="px-5 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3EFE6]">
              {customers.map((c) => (
                <tr key={c._id}>
                  <td className="px-5 py-3 font-medium text-[#141210]">{c.name}</td>
                  <td className="px-5 py-3 text-[#6E655C]">{c.email}</td>
                  <td className="px-5 py-3 uppercase text-xs font-semibold text-[#9E7B3B]">
                    {c.role}
                  </td>
                  <td className="px-5 py-3 text-xs text-[#7A7167]">
                    {new Date(c.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
