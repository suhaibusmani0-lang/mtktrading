"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

const COLLECTIONS = [
  {
    index: "01",
    name: "Bridal & Formals",
    subtitle: "Hand-worked Zardozi & Raw Silk",
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=85",
  },
  {
    index: "02",
    name: "Luxury Chiffon",
    subtitle: "Scalloped Organza & Pearl Work",
    image:
      "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=85",
  },
  {
    index: "03",
    name: "Lawn Pret",
    subtitle: "Swiss Voile & Chikankari",
    image:
      "https://images.unsplash.com/photo-1583391733956-6c78276477e2?auto=format&fit=crop&w=800&q=85",
  },
  {
    index: "04",
    name: "Velvet Edit",
    subtitle: "9000 Micro-Velvet Eveningwear",
    image:
      "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?auto=format&fit=crop&w=800&q=85",
  },
];

export default function HomePage() {
  const [featured, setFeatured] = useState<ProductCardData[]>([]);
  const [bestSellers, setBestSellers] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [fRes, bRes] = await Promise.all([
          fetch("/api/products?featured=true"),
          fetch("/api/products?bestSeller=true"),
        ]);
        if (fRes.ok) {
          const fData = await fRes.json();
          setFeatured(fData.products?.slice(0, 4) || []);
        }
        if (bRes.ok) {
          const bData = await bRes.json();
          setBestSellers(bData.products?.slice(0, 4) || []);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div>
      {/* Editorial Split Hero */}
      <section className="border-b border-[#E5DEC9] bg-[#FAF8F4]">
        <div className="mx-auto grid max-w-7xl items-center lg:grid-cols-12">
          <div className="px-4 py-14 sm:px-8 lg:col-span-6 lg:py-24 lg:pr-14">
            <div className="flex items-center gap-3">
              <span className="h-[1px] w-10 bg-[#C5A059]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E7B3B]">
                Pakistani Couture &amp; Ladies&apos; Atelier
              </span>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-normal leading-[1.08] tracking-tight text-[#141210] sm:text-5xl lg:text-6xl">
              Heirloom Embroidery,{" "}
              <span className="italic text-[#9E7B3B]">Modern Grace</span>
            </h1>

            <p className="mt-6 max-w-lg text-[15px] leading-relaxed text-[#4A443E]">
              MKT Trading presents an archive of hand-worked Pakistani bridal ghararas, pure crinkle
              chiffon formals, 9000 micro-velvet edits, and breathable Swiss voile lawn — tailored
              for women who value timeless craft.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/shop"
                className="inline-flex items-center gap-3 bg-[#11100E] px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#C5A059] transition hover:bg-[#2A2520]"
              >
                Explore Collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop?category=Bridal+%26+Formals"
                className="inline-flex items-center gap-2 border border-[#11100E] px-8 py-4 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#11100E] transition hover:bg-[#11100E] hover:text-[#C5A059]"
              >
                Bridal Atelier
              </Link>
            </div>

            {/* Subtle Crest Signature */}
            <div className="mt-12 flex items-center gap-4 border-t border-[#E5DEC9] pt-6">
              <div className="border border-[#E5DEC9] bg-white p-1.5">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/logo.png"
                  alt="MKT Trading Crest"
                  className="h-14 w-auto object-contain"
                />
              </div>
              <div>
                <p className="font-serif text-lg font-medium tracking-wider text-[#141210]">
                  The 2026 Festive &amp; Bridal Archive
                </p>
                <p className="text-xs text-[#7A7167]">
                  Available in Stitched Sizes (XS–XL) &amp; Unstitched 3-Piece
                </p>
              </div>
            </div>
          </div>

          {/* Right Full-Bleed Editorial Portrait */}
          <div className="relative h-[520px] overflow-hidden border-l border-[#E5DEC9] bg-[#141210] lg:col-span-6 lg:h-[680px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1100&q=85"
              alt="MKT Trading Pakistani Couture"
              className="h-full w-full object-cover object-top"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#11100E]/50 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between border-t border-white/25 pt-4 text-white">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#E5DEC9]">
                  Featured Look
                </p>
                <p className="font-serif text-xl">Zari-e-Noor Ivory Chiffon</p>
              </div>
              <Link
                href="/product/zari-e-noor-ivory-chiffon-3-piece"
                className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#C5A059] hover:underline"
              >
                View Piece →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Numbered Lookbook Categories */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-[#E5DEC9] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
              Signature Edits
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#141210] sm:text-4xl">
              Curated by Silhouette &amp; Fabric
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#141210] hover:text-[#9E7B3B]"
          >
            View All Editions <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {COLLECTIONS.map((col) => (
            <Link
              key={col.name}
              href={`/shop?category=${encodeURIComponent(col.name)}`}
              className="group relative aspect-[3/4] overflow-hidden border border-[#E5DEC9] bg-[#141210]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={col.image}
                alt={col.name}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105 group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#11100E]/90 via-[#11100E]/15 to-transparent" />
              <span className="absolute left-5 top-5 font-serif text-sm tracking-[0.2em] text-[#C5A059]">
                {col.index}
              </span>
              <div className="absolute inset-x-5 bottom-5">
                <p className="text-[10px] uppercase tracking-[0.22em] text-[#D8C7A0]">
                  {col.subtitle}
                </p>
                <h3 className="mt-1 font-serif text-2xl font-normal text-white">{col.name}</h3>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Ensembles */}
      <section className="border-y border-[#E5DEC9] bg-white py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E7B3B]">
              Atelier Selection
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#141210] sm:text-4xl">
              Featured Pakistani Couture
            </h2>
          </div>

          {loading ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="aspect-[3/4] animate-pulse bg-[#EFE9DC]" />
              ))}
            </div>
          ) : (
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Bespoke Craftsmanship Editorial Band */}
      <section className="bg-[#11100E] py-20 text-[#FAF8F4]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 border-b border-[#2A2520] pb-12 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#C5A059]">
                The MKT Standard
              </p>
              <h2 className="mt-3 font-serif text-3xl font-normal leading-tight text-white sm:text-4xl">
                Every stitch carries generations of Pakistani artistry.
              </h2>
            </div>
            <div className="lg:col-span-5">
              <p className="text-sm leading-relaxed text-[#A89E91]">
                From hand-knotted dabka and tilla work to breathable Swiss voile and plush 9000
                micro-velvet, each MKT Trading ensemble is inspected piece by piece before dispatch.
              </p>
            </div>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-3">
            <div className="border-l border-[#C5A059]/40 pl-6">
              <span className="font-serif text-2xl text-[#C5A059]">01</span>
              <h3 className="mt-2 font-serif text-xl text-white">Hand-Worked Embellishments</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9E9488]">
                Authentic zardozi, gota patti, resham, and pearl finishing executed by master
                karigars.
              </p>
            </div>
            <div className="border-l border-[#C5A059]/40 pl-6">
              <span className="font-serif text-2xl text-[#C5A059]">02</span>
              <h3 className="mt-2 font-serif text-xl text-white">Stitched &amp; Unstitched</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9E9488]">
                Order ready-to-wear in XS–XL with custom tailoring notes, or choose 3-piece
                unstitched fabric.
              </p>
            </div>
            <div className="border-l border-[#C5A059]/40 pl-6">
              <span className="font-serif text-2xl text-[#C5A059]">03</span>
              <h3 className="mt-2 font-serif text-xl text-white">White-Glove Dispatch</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#9E9488]">
                Complimentary express shipping above $200 with instant email receipts and live
                order tracking.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[#E5DEC9] pb-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
              Client Favorites
            </p>
            <h2 className="mt-2 font-serif text-3xl font-normal text-[#141210] sm:text-4xl">
              Signature Best Sellers
            </h2>
          </div>
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#141210] hover:text-[#9E7B3B]"
          >
            Explore All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestSellers.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
