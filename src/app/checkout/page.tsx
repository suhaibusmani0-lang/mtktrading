"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Lock, Tag, ArrowLeft } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface PlacedOrder {
  orderNumber: string;
  total: number;
  customerEmail: string;
  emailSent?: boolean;
}

export default function CheckoutPage() {
  const { user, cart, cartSubtotal, clearCart, showToast } = useStore();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [country, setCountry] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"Card" | "Cash on Delivery" | "PayPal">(
    "Card"
  );
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || "");
      setCustomerEmail((prev) => prev || user.email || "");
      setCustomerPhone((prev) => prev || user.phone || "");
      if (user.shippingAddress) {
        setStreet((prev) => prev || user.shippingAddress?.street || "");
        setCity((prev) => prev || user.shippingAddress?.city || "");
        setState((prev) => prev || user.shippingAddress?.state || "");
        setZipCode((prev) => prev || user.shippingAddress?.zipCode || "");
        setCountry((prev) => prev || user.shippingAddress?.country || "");
      }
    }
  }, [user]);

  const discount = appliedPromo === "MKT10" ? Number((cartSubtotal * 0.1).toFixed(2)) : 0;
  const afterDiscount = cartSubtotal - discount;
  const shippingCost = afterDiscount >= 200 || afterDiscount === 0 ? 0 : 15;
  const total = Number((afterDiscount + shippingCost).toFixed(2));

  const handleApplyPromo = () => {
    const code = promoInput.trim().toUpperCase();
    if (code === "MKT10") {
      setAppliedPromo("MKT10");
      showToast("Promo code MKT10 applied (10% off)!");
    } else {
      showToast("Invalid promo code. Try MKT10.");
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress: {
            street,
            city,
            state,
            zipCode,
            country,
          },
          items: cart,
          promoCode: appliedPromo,
          paymentMethod,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to place order.");
        return;
      }

      clearCart();
      setPlacedOrder({
        orderNumber: data.order.orderNumber,
        total: data.order.total,
        customerEmail: data.order.customerEmail,
        emailSent: data.emailSent,
      });
    } catch {
      setError("Network error while placing order.");
    } finally {
      setPlacing(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="rounded-2xl border border-[#C5A059] bg-white p-10 shadow-lg">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
            Order Confirmed
          </p>
          <h1 className="mt-2 font-serif text-4xl font-medium text-[#141210]">
            Thank You for Shopping with MKT Trading
          </h1>
          <p className="mt-3 text-sm text-[#6E655C]">
            Order Number: <strong className="text-[#141210]">#{placedOrder.orderNumber}</strong>
          </p>
          <p className="mt-1 text-sm text-[#6E655C]">
            Total Paid: <strong className="text-[#9E7B3B]">${placedOrder.total.toFixed(2)}</strong>
          </p>
          <p className="mt-4 text-xs text-[#7A7167]">
            {placedOrder.emailSent
              ? `A detailed receipt has been sent via Gmail to ${placedOrder.customerEmail}.`
              : `Order saved to MongoDB for ${placedOrder.customerEmail}. (Configure Gmail SMTP in .env.local to send email receipts.)`}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              href="/profile"
              className="rounded bg-[#141210] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#C5A059]"
            >
              View Order History
            </Link>
            <Link
              href="/shop"
              className="rounded border border-[#D8CEB8] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#141210]"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#141210]">Your Shopping Bag is Empty</h1>
        <p className="mt-2 text-sm text-[#6E655C]">
          Add Pakistani suits or couture ensembles before checking out.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded bg-[#141210] px-7 py-3 text-xs font-semibold uppercase tracking-widest text-[#C5A059]"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#7A7167] hover:text-[#141210]"
      >
        <ArrowLeft className="h-4 w-4" /> Continue Shopping
      </Link>

      <h1 className="mt-4 font-serif text-4xl font-medium text-[#141210]">
        Secure Checkout
      </h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <form onSubmit={handlePlaceOrder} className="space-y-6 lg:col-span-7">
          {error && (
            <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-700">
              {error}
            </div>
          )}

          <div className="rounded-xl border border-[#E8E0CE] bg-white p-6">
            <h2 className="font-serif text-2xl text-[#141210]">Contact Information</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Email (for Gmail Receipt)
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+1 (555) 123-4567"
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E8E0CE] bg-white p-6">
            <h2 className="font-serif text-2xl text-[#141210]">Shipping Address</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="123 Fifth Avenue, Apt 4B"
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                    State
                  </label>
                  <input
                    type="text"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    placeholder="State / Province"
                    className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                    ZIP Code
                  </label>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="Postal Code"
                    className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-[#E8E0CE] bg-white p-6">
            <h2 className="font-serif text-2xl text-[#141210]">Payment Method</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(["Card", "PayPal", "Cash on Delivery"] as const).map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`rounded-lg border p-3 text-xs font-semibold uppercase tracking-wider transition ${
                    paymentMethod === method
                      ? "border-[#141210] bg-[#141210] text-[#C5A059]"
                      : "border-[#D8CEB8] text-[#4A443E]"
                  }`}
                >
                  {method}
                </button>
              ))}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={placing}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#141210] py-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A059] transition hover:bg-[#2A2520] disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {placing ? "Processing Order..." : `Complete Order — $${total.toFixed(2)}`}
          </button>
        </form>

        {/* Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-xl border border-[#E8E0CE] bg-white p-6">
            <h2 className="font-serif text-2xl text-[#141210]">Order Summary</h2>
            <div className="mt-4 divide-y divide-[#F3EFE6]">
              {cart.map((item) => (
                <div key={`${item.slug}-${item.size}`} className="flex gap-3 py-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-16 w-14 rounded object-cover"
                  />
                  <div className="flex-1 text-sm">
                    <p className="font-medium text-[#141210]">{item.name}</p>
                    <p className="text-xs text-[#7A7167]">
                      Size: {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo */}
            <div className="mt-4 flex gap-2 border-t border-[#E8E0CE] pt-4">
              <div className="relative flex-1">
                <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B7D6B]" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try MKT10)"
                  className="w-full rounded border border-[#D8CEB8] py-2 pl-9 pr-3 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyPromo}
                className="rounded bg-[#141210] px-4 text-xs font-semibold uppercase tracking-wider text-[#C5A059]"
              >
                Apply
              </button>
            </div>

            <div className="mt-5 space-y-2 border-t border-[#E8E0CE] pt-4 text-sm">
              <div className="flex justify-between text-[#6E655C]">
                <span>Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>Promo ({appliedPromo})</span>
                  <span>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E655C]">
                <span>Shipping</span>
                <span>{shippingCost === 0 ? "FREE" : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between border-t border-[#E8E0CE] pt-3 text-lg font-semibold text-[#141210]">
                <span>Total</span>
                <span className="text-[#9E7B3B]">${total.toFixed(2)}</span>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                  Country
                </label>
                <input
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="Country"
                  className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
