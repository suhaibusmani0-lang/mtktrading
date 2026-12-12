"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal } from "lucide-react";
import { ProductCard, ProductCardData } from "@/components/ProductCard";

const CATEGORIES = [
  "All",
  "Bridal & Formals",
  "Luxury Chiffon",
  "Lawn Pret",
  "Velvet Edit",
  "Festive Pret",
  "Unstitched 3-Piece",
];

function ShopContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialCategory = searchParams.get("category") || "All";
  const initialSearch = searchParams.get("search") || "";

  const [category, setCategory] = useState(initialCategory);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState("newest");
  const [products, setProducts] = useState<ProductCardData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setCategory(searchParams.get("category") || "All");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category && category !== "All") params.set("category", category);
        if (search) params.set("search", search);
        if (sort) params.set("sort", sort);

        const res = await fetch(`/api/products?${params.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [category, search, sort]);

  const handleCategoryChange = (cat: string) => {
    setCategory(cat);
    const params = new URLSearchParams();
    if (cat !== "All") params.set("category", cat);
    if (search) params.set("search", search);
    router.push(`/shop${params.toString() ? `?${params.toString()}` : ""}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="border-b border-[#E8E0CE] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
          MKT Trading Boutique
        </p>
        <h1 className="mt-2 font-serif text-4xl font-medium text-[#141210]">
          {category === "All" ? "All Pakistani Suits & Couture" : category}
        </h1>
        <p className="mt-2 text-sm text-[#6E655C]">
          Handcrafted Pakistani ladies&apos; apparel available in stitched standard sizes &amp;
          unstitched 3-piece fabrics.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="mt-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full px-4 py-2 text-xs font-medium uppercase tracking-wider transition ${
                category === cat
                  ? "bg-[#141210] text-[#C5A059]"
                  : "border border-[#E8E0CE] bg-white text-[#4A443E] hover:border-[#C5A059]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B7D6B]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search suits, fabric..."
              className="rounded-md border border-[#E8E0CE] bg-white py-2 pl-9 pr-4 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#8B7D6B]" />
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-md border border-[#E8E0CE] bg-white px-3 py-2 text-sm focus:border-[#C5A059] focus:outline-none"
            >
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
            <div key={n} className="aspect-[3/4] animate-pulse rounded-lg bg-[#EFE9DC]" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-16 rounded-xl border border-[#E8E0CE] bg-white p-12 text-center">
          <p className="font-serif text-2xl text-[#141210]">No suits matched your filter</p>
          <p className="mt-2 text-sm text-[#6E655C]">
            Try clearing your search or exploring another collection.
          </p>
          <button
            onClick={() => {
              setSearch("");
              handleCategoryChange("All");
            }}
            className="mt-6 rounded bg-[#141210] px-6 py-2.5 text-xs font-semibold uppercase tracking-widest text-[#C5A059]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#6E655C]">
          Loading MKT Trading Collection...
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
