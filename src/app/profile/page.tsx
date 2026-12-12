"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Package, User, Heart, Lock, LogOut, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

interface OrderRecord {
  _id: string;
  orderNumber: string;
  total: number;
  status: string;
  trackingNumber?: string;
  createdAt: string;
  items: Array<{
    name: string;
    size: string;
    quantity: number;
    price: number;
    image: string;
  }>;
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, authLoading, refreshUser, logout, showToast } = useStore();

  const [tab, setTab] = useState<"profile" | "orders" | "wishlist" | "security">("profile");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [saving, setSaving] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [wishlistProducts, setWishlistProducts] = useState<ProductCardData[]>([]);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setPhone(user.phone || "");
      setStreet(user.shippingAddress?.street || "");
      setCity(user.shippingAddress?.city || "");
      setState(user.shippingAddress?.state || "");
      setZipCode(user.shippingAddress?.zipCode || "");
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders || []))
      .catch(() => {});

    fetch("/api/products")
      .then((r) => r.json())
      .then((d) => {
        const all: ProductCardData[] = d.products || [];
        setWishlistProducts(all.filter((p) => user.wishlist?.includes(p.slug)));
      })
      .catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          shippingAddress: { street, city, state, zipCode, country: user?.shippingAddress?.country || "" },
        }),
      });
      if (res.ok) {
        await refreshUser();
        showToast("Profile & shipping address saved!");
      } else {
        showToast("Failed to save profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok) {
      setCurrentPassword("");
      setNewPassword("");
      showToast("Password updated successfully!");
    } else {
      showToast(data.error || "Could not update password.");
    }
  };

  if (authLoading || !user) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center text-sm text-[#6E655C]">
        Loading your MKT Trading profile...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8E0CE] pb-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
            Customer Account
          </p>
          <h1 className="mt-1 font-serif text-4xl font-medium text-[#141210]">
            Welcome, {user.name}
          </h1>
          <p className="text-sm text-[#6E655C]">{user.email}</p>
        </div>

        <div className="flex items-center gap-3">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 rounded bg-[#141210] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#C5A059]"
            >
              <ShieldCheck className="h-4 w-4" /> Admin Panel
            </Link>
          )}
          <button
            onClick={async () => {
              await logout();
              router.push("/");
            }}
            className="inline-flex items-center gap-2 rounded border border-[#D8CEB8] bg-white px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#141210] hover:border-red-400 hover:text-red-600"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: "profile", label: "Profile & Address", icon: User },
          { id: "orders", label: `Orders (${orders.length})`, icon: Package },
          { id: "wishlist", label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
          { id: "security", label: "Security", icon: Lock },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setTab(item.id as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-wider transition ${
                tab === item.id
                  ? "bg-[#141210] text-[#C5A059]"
                  : "border border-[#E8E0CE] bg-white text-[#4A443E]"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-8">
        {tab === "profile" && (
          <form
            onSubmit={handleSaveProfile}
            className="max-w-2xl space-y-5 rounded-xl border border-[#E8E0CE] bg-white p-6"
          >
            <h2 className="font-serif text-2xl text-[#141210]">Personal &amp; Shipping Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Street Address
                </label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  City
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                    State
                  </label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
                  />
                </div>
              </div>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="rounded bg-[#141210] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#C5A059] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        )}

        {tab === "orders" && (
          <div className="space-y-4">
            {orders.length === 0 ? (
              <div className="rounded-xl border border-[#E8E0CE] bg-white p-10 text-center">
                <p className="font-serif text-2xl text-[#141210]">No orders yet</p>
                <Link
                  href="/shop"
                  className="mt-4 inline-block rounded bg-[#141210] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#C5A059]"
                >
                  Start Shopping
                </Link>
              </div>
            ) : (
              orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-xl border border-[#E8E0CE] bg-white p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F3EFE6] pb-4">
                    <div>
                      <span className="font-serif text-xl font-semibold text-[#141210]">
                        Order #{order.orderNumber}
                      </span>
                      <p className="text-xs text-[#7A7167]">
                        Placed on {new Date(order.createdAt).toLocaleDateString()}
                        {order.trackingNumber ? ` • Tracking: ${order.trackingNumber}` : ""}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="rounded-full bg-[#141210] px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-[#C5A059]">
                        {order.status}
                      </span>
                      <span className="text-base font-semibold text-[#141210]">
                        ${order.total.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {order.items.map((item, idx) => (
                      <div key={idx} className="flex items-center gap-3 text-sm">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-14 w-12 rounded object-cover"
                        />
                        <div>
                          <p className="font-medium text-[#141210]">{item.name}</p>
                          <p className="text-xs text-[#7A7167]">
                            Size {item.size} × {item.quantity} — ${item.price.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === "wishlist" && (
          <div>
            {wishlistProducts.length === 0 ? (
              <div className="rounded-xl border border-[#E8E0CE] bg-white p-10 text-center text-sm text-[#6E655C]">
                Your wishlist is empty. Tap the heart icon on any suit to save it here.
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {wishlistProducts.map((p) => (
                  <ProductCard key={p.slug} product={p} />
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "security" && (
          <form
            onSubmit={handlePasswordChange}
            className="max-w-md space-y-4 rounded-xl border border-[#E8E0CE] bg-white p-6"
          >
            <h2 className="font-serif text-2xl text-[#141210]">Change Password</h2>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="rounded bg-[#141210] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#C5A059]"
            >
              Update Password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
