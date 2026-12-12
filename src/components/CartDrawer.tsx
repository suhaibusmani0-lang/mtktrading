"use client";

import Link from "next/link";
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    updateQuantity,
    removeFromCart,
    cartSubtotal,
  } = useStore();

  if (!isCartOpen) return null;

  const freeShippingThreshold = 200;
  const remaining = Math.max(0, freeShippingThreshold - cartSubtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col bg-[#FAF8F4] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E5DEC9] bg-white px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#9E7B3B]" />
            <h2 className="font-serif text-xl font-medium tracking-wide text-[#141210]">
              Shopping Bag
            </h2>
          </div>
          <button
            onClick={() => setIsCartOpen(false)}
            className="p-1.5 text-[#6E655C] transition hover:text-[#141210]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Free Shipping Bar */}
        <div className="border-b border-[#E5DEC9] bg-[#11100E] px-6 py-2.5 text-center text-[11px] uppercase tracking-[0.16em] text-[#FAF8F4]">
          {remaining === 0 ? (
            <span className="text-[#C5A059]">Complimentary Express Shipping Unlocked</span>
          ) : (
            <span>
              Add <strong className="text-[#C5A059]">${remaining.toFixed(2)}</strong> for{" "}
              <strong className="text-[#C5A059]">Complimentary Shipping</strong>
            </span>
          )}
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-10 w-10 text-[#D5C7AA]" />
              <p className="mt-4 font-serif text-2xl text-[#141210]">Your bag is empty</p>
              <p className="mt-1 text-sm text-[#7A7167]">
                Explore our handcrafted Pakistani suits &amp; ladies couture.
              </p>
              <Link
                href="/shop"
                onClick={() => setIsCartOpen(false)}
                className="mt-6 bg-[#11100E] px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A059]"
              >
                Explore Collection
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={`${item.slug}-${item.size}`}
                  className="flex gap-4 border border-[#E5DEC9] bg-white p-3"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-24 w-20 object-cover"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={() => setIsCartOpen(false)}
                          className="font-serif text-base font-medium leading-tight text-[#141210] hover:text-[#9E7B3B]"
                        >
                          {item.name}
                        </Link>
                        <button
                          onClick={() => removeFromCart(item.slug, item.size)}
                          className="text-[#9B9083] hover:text-red-600"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-1 text-xs text-[#7A7167]">Size: {item.size}</p>
                      {item.stitchingNote && (
                        <p className="mt-0.5 text-[11px] italic text-[#9E7B3B]">
                          Note: {item.stitchingNote}
                        </p>
                      )}
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center border border-[#E5DEC9]">
                        <button
                          onClick={() => updateQuantity(item.slug, item.size, item.quantity - 1)}
                          className="px-2 py-1 text-[#141210] hover:bg-[#F5F0E6]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.slug, item.size, item.quantity + 1)}
                          className="px-2 py-1 text-[#141210] hover:bg-[#F5F0E6]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <span className="text-sm font-semibold text-[#141210]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="border-t border-[#E5DEC9] bg-white p-6">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6E655C]">Subtotal</span>
              <span className="text-lg font-semibold text-[#141210]">
                ${cartSubtotal.toFixed(2)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#8B7D6B]">
              Privilege codes &amp; shipping calculated at checkout.
            </p>
            <Link
              href="/checkout"
              onClick={() => setIsCartOpen(false)}
              className="mt-4 flex w-full items-center justify-center gap-2 bg-[#11100E] py-3.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A059] transition hover:bg-[#2A2520]"
            >
              Proceed to Checkout
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
