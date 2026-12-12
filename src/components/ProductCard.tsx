"use client";

import Link from "next/link";
import { Heart, ShoppingBag } from "lucide-react";
import { useStore } from "@/context/StoreContext";

export interface ProductCardData {
  _id?: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  fabric: string;
  color: string;
  images: string[];
  sizes: string[];
  rating?: number;
  numReviews?: number;
}

export function ProductCard({ product }: { product: ProductCardData }) {
  const { user, toggleWishlist, addToCart } = useStore();
  const isWishlisted = user?.wishlist?.includes(product.slug);

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      productId: product._id || product.slug,
      slug: product.slug,
      name: product.name,
      image: product.images[0] || "/logo.png",
      price: product.price,
      size: product.sizes?.[0] || "M",
      quantity: 1,
    });
  };

  return (
    <div className="group flex flex-col border border-[#EAE2D0] bg-white transition-colors duration-300 hover:border-[#C5A059]">
      <Link
        href={`/product/${product.slug}`}
        className="relative aspect-[3/4] overflow-hidden bg-[#F5F0E6]"
      >
        {/* Primary Image */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.images[0]}
          alt={product.name}
          className={`h-full w-full object-cover transition-all duration-700 ${
            product.images[1]
              ? "group-hover:scale-105 group-hover:opacity-0"
              : "group-hover:scale-105"
          }`}
        />

        {/* Secondary Hover Image */}
        {product.images[1] && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.images[1]}
            alt={product.name}
            className="absolute inset-0 h-full w-full object-cover opacity-0 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
          />
        )}

        {product.compareAtPrice && product.compareAtPrice > product.price && (
          <span className="absolute left-3 top-3 bg-[#11100E] px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#C5A059]">
            Save ${product.compareAtPrice - product.price}
          </span>
        )}

        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.slug);
          }}
          aria-label="Toggle wishlist"
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center bg-white/90 text-[#141210] transition hover:bg-[#141210] hover:text-[#C5A059]"
        >
          <Heart className={`h-4 w-4 ${isWishlisted ? "fill-[#C5A059] text-[#C5A059]" : ""}`} />
        </button>

        <div className="absolute inset-x-0 bottom-0 translate-y-full transition-transform duration-300 group-hover:translate-y-0">
          <button
            onClick={handleQuickAdd}
            className="flex w-full items-center justify-center gap-2 bg-[#11100E]/95 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#C5A059] transition hover:bg-[#C5A059] hover:text-[#11100E]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            Add to Bag
          </button>
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#9E7B3B]">
            {product.category}
          </p>
          <Link href={`/product/${product.slug}`}>
            <h3 className="mt-1.5 font-serif text-lg font-medium leading-snug text-[#141210] transition group-hover:text-[#9E7B3B]">
              {product.name}
            </h3>
          </Link>
          <p className="mt-1 text-xs text-[#7A7167]">{product.fabric}</p>
        </div>

        <div className="mt-3.5 flex items-baseline gap-2.5 border-t border-[#F3EFE6] pt-3">
          <span className="text-sm font-semibold tracking-wide text-[#141210]">
            ${product.price.toFixed(2)}
          </span>
          {product.compareAtPrice && product.compareAtPrice > product.price && (
            <span className="text-xs text-[#9B9083] line-through">
              ${product.compareAtPrice.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
