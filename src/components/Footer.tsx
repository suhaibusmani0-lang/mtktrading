"use client";

import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/context/StoreContext";

export function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const { showToast } = useStore();

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        showToast("Welcome to the MKT Trading Private List.");
        setEmail("");
      } else {
        showToast(data.error || "Could not subscribe.");
      }
    } catch {
      showToast("Network error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="border-t border-[#C5A059]/40 bg-[#11100E] text-[#E5DEC9]">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-12 lg:px-8">
        {/* Brand Column with large transparent-bg logo */}
        <div className="md:col-span-4">
          <Link href="/" className="inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="MKT Trading"
              className="h-32 w-auto object-contain sm:h-36"
            />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#A89E91]">
            A luxury house dedicated to authentic Pakistani designer suits, hand-embroidered
            bridal couture, and fine ladies&apos; apparel crafted with heritage artistry.
          </p>
        </div>

        {/* Collections */}
        <div className="md:col-span-2">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A059]">
            Atelier Edits
          </h4>
          <ul className="mt-5 space-y-3 text-sm text-[#C7BFAE]">
            <li>
              <Link href="/shop?category=Bridal+%26+Formals" className="hover:text-[#C5A059]">
                Bridal &amp; Formals
              </Link>
            </li>
            <li>
              <Link href="/shop?category=Luxury+Chiffon" className="hover:text-[#C5A059]">
                Luxury Chiffon
              </Link>
            </li>
            <li>
              <Link href="/shop?category=Lawn+Pret" className="hover:text-[#C5A059]">
                Lawn Pret
              </Link>
            </li>
            <li>
              <Link href="/shop?category=Velvet+Edit" className="hover:text-[#C5A059]">
                Velvet Edit
              </Link>
            </li>
            <li>
              <Link href="/shop?category=Unstitched+3-Piece" className="hover:text-[#C5A059]">
                Unstitched 3-Piece
              </Link>
            </li>
          </ul>
        </div>

        {/* Client Services */}
        <div className="md:col-span-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A059]">
            Client Concierge
          </h4>
          <ul className="mt-5 space-y-3 text-sm text-[#C7BFAE]">
            <li>
              <Link href="/profile" className="hover:text-[#C5A059]">
                Client Profile &amp; Orders
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-[#C5A059]">
                Sign In / Create Account
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:text-[#C5A059]">
                Bag &amp; Checkout
              </Link>
            </li>
            <li className="text-[#8E8478]">concierge@mkttrading.com</li>
            <li className="text-[#8E8478]">Worldwide Express Dispatch</li>
          </ul>
        </div>

        {/* Private List */}
        <div className="md:col-span-3">
          <h4 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A059]">
            Private Salon List
          </h4>
          <p className="mt-5 text-sm leading-relaxed text-[#A89E91]">
            Receive private invitations to seasonal festive drops and 10% off your first order.
          </p>
          <form onSubmit={handleSubscribe} className="mt-4 flex flex-col gap-2.5">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="border border-[#332E28] bg-[#181614] px-3.5 py-2.5 text-sm text-white placeholder-[#7A7167] focus:border-[#C5A059] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#C5A059] py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#11100E] transition hover:bg-[#D4B370] disabled:opacity-60"
            >
              {loading ? "Joining..." : "Subscribe"}
            </button>
          </form>
        </div>
      </div>

      {/* Bottom Bar with Centered Developed by Zarnetic */}
      <div className="border-t border-[#24201B]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-2 px-4 py-6 text-center text-xs text-[#8B8175] sm:px-6 lg:px-8">
          <p>
            Developed by{" "}
            <a
              href="https://www.zarnetic.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold tracking-wider text-[#C5A059] transition hover:text-white hover:underline"
            >
              Zarnetic
            </a>
          </p>
          <p className="text-[11px] text-[#6E665C]">
            © {new Date().getFullYear()} MKT Trading. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
