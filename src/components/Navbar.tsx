"use client";

import Link from "next/link";
import { useState } from "react";
import { ShoppingBag, User, Search, Menu, X, ShieldCheck } from "lucide-react";
import { useStore } from "@/context/StoreContext";
import { useRouter } from "next/navigation";

export function Navbar() {
  const { user, cartCount, setIsCartOpen } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      router.push(`/shop?search=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm("");
    }
  };

  const leftLinks = [
    { href: "/shop", label: "Collections" },
    { href: "/shop?category=Bridal+%26+Formals", label: "Bridal" },
    { href: "/shop?category=Luxury+Chiffon", label: "Chiffon" },
    { href: "/shop?category=Lawn+Pret", label: "Lawn Pret" },
    { href: "/shop?category=Velvet+Edit", label: "Velvet" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5DEC9] bg-white/95 backdrop-blur-md">
      {/* Top Atelier Bar */}
      <div className="bg-[#11100E] px-4 py-2 text-center text-[10px] font-medium uppercase tracking-[0.28em] text-[#D8C7A0]">
        Complimentary Express Shipping Over $200 &nbsp;•&nbsp; Privilege Code:{" "}
        <span className="font-semibold text-[#C5A059]">MKT10</span>
      </div>

      <div className="relative mx-auto flex min-h-[76px] max-w-7xl items-center justify-between px-4 py-2 sm:px-6 lg:grid lg:grid-cols-3 lg:px-8">
        {/* Left: Mobile Menu / Desktop Links */}
        <div className="flex items-center">
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 text-[#141210] hover:text-[#9E7B3B] lg:hidden"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <nav className="hidden items-center gap-6 lg:flex">
            {leftLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[11px] font-medium uppercase tracking-[0.18em] text-[#2A2622] transition hover:text-[#9E7B3B]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Center: Prominent MKT Trading Crest Logo (dead-center on mobile & desktop) */}
        <div className="pointer-events-none absolute inset-x-0 flex justify-center lg:pointer-events-auto lg:static">
          <Link href="/" className="pointer-events-auto group flex items-center justify-center py-0.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="MKT Trading"
              className="h-14 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.03] sm:h-16 lg:h-20"
            />
          </Link>
        </div>

        {/* Right: Search, Admin, Account, Bag */}
        <div className="flex items-center justify-end gap-2 sm:gap-4">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            aria-label="Search"
            className="p-2 text-[#141210] transition hover:text-[#9E7B3B]"
          >
            <Search className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
          </button>

          {user?.role === "admin" && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 border border-[#C5A059] bg-[#141210] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C5A059] transition hover:bg-[#C5A059] hover:text-[#141210] sm:flex"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin
            </Link>
          )}

          <Link
            href={user ? "/profile" : "/login"}
            className="flex items-center gap-1.5 p-2 text-[11px] font-medium uppercase tracking-[0.16em] text-[#141210] transition hover:text-[#9E7B3B]"
          >
            <User className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
            <span className="hidden md:inline">
              {user ? user.name.split(" ")[0] : "Account"}
            </span>
          </Link>

          <button
            onClick={() => setIsCartOpen(true)}
            aria-label="Open Shopping Bag"
            className="flex items-center gap-2 border border-[#141210] bg-[#141210] px-3.5 py-2 text-[11px] font-medium uppercase tracking-[0.18em] text-[#C5A059] transition hover:bg-white hover:text-[#141210]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Bag</span>
            <span>({cartCount})</span>
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-[#E5DEC9] bg-[#FAF8F4] px-4 py-3.5">
          <form onSubmit={handleSearch} className="mx-auto flex max-w-2xl gap-2">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Pakistani suits, chiffon, bridal, velvet..."
              className="flex-1 border border-[#D8CEB8] bg-white px-4 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
              autoFocus
            />
            <button
              type="submit"
              className="bg-[#141210] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A059]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E5DEC9] bg-[#FAF8F4] px-6 py-5 lg:hidden">
          <div className="flex flex-col gap-3.5">
            {leftLinks.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border-b border-[#E8E0CE] pb-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#141210]"
              >
                {link.label}
              </Link>
            ))}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="text-xs font-semibold uppercase tracking-[0.2em] text-[#9E7B3B]"
              >
                Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
