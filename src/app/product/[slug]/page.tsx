"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star, Check, Truck, ShieldCheck, ArrowLeft } from "lucide-react";
import { useStore } from "@/context/StoreContext";

interface Review {
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface ProductDetail {
  _id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  category: string;
  fabric: string;
  color: string;
  sizes: string[];
  images: string[];
  stock: number;
  rating: number;
  numReviews: number;
  reviews: Review[];
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { user, addToCart, toggleWishlist, showToast } = useStore();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [stitchingNote, setStitchingNote] = useState("");

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.product);
          if (data.product?.sizes?.length > 0) {
            setSelectedSize(data.product.sizes[0]);
          }
        }
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      productId: product._id || product.slug,
      slug: product.slug,
      name: product.name,
      image: product.images[0] || "/logo.png",
      price: product.price,
      size: selectedSize || product.sizes[0] || "M",
      quantity,
      stitchingNote: stitchingNote.trim() || undefined,
    });
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${product.slug}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (res.ok) {
        setProduct(data.product);
        setComment("");
        showToast("Thank you for your review!");
      } else {
        showToast(data.error || "Could not submit review.");
      }
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-[#6E655C]">
        Loading Pakistani couture details...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-serif text-3xl text-[#141210]">Product Not Found</h1>
        <Link
          href="/shop"
          className="mt-6 inline-block rounded bg-[#141210] px-6 py-3 text-xs font-semibold uppercase tracking-widest text-[#C5A059]"
        >
          Back to Shop
        </Link>
      </div>
    );
  }

  const isWishlisted = user?.wishlist?.includes(product.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-[#7A7167] hover:text-[#141210]"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Collection
      </Link>

      <div className="mt-8 grid gap-10 lg:grid-cols-2">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-[3/4] overflow-hidden rounded-xl border border-[#E8E0CE] bg-[#F5F0E6]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={product.images[selectedImage] || product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-3">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`h-24 w-20 overflow-hidden rounded-lg border-2 transition ${
                    selectedImage === i ? "border-[#C5A059]" : "border-transparent opacity-70"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Panel */}
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#9E7B3B]">
            {product.category}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium text-[#141210] sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-4">
            <div className="flex items-center gap-1 text-sm text-[#9E7B3B]">
              <Star className="h-4 w-4 fill-[#C5A059] text-[#C5A059]" />
              <span className="font-semibold text-[#141210]">{product.rating || 4.9}</span>
              <span className="text-[#7A7167]">({product.numReviews || 0} reviews)</span>
            </div>
            <span className="text-xs font-medium text-emerald-700">
              {product.stock > 0 ? `In Stock (${product.stock} left)` : "Made to Order"}
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-semibold text-[#141210]">
              ${product.price.toFixed(2)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <span className="text-lg text-[#9B9083] line-through">
                ${product.compareAtPrice.toFixed(2)}
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#4A443E]">{product.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-4 rounded-lg border border-[#E8E0CE] bg-white p-4 text-xs">
            <div>
              <span className="uppercase tracking-wider text-[#8B7D6B]">Fabric</span>
              <p className="mt-1 font-medium text-[#141210]">{product.fabric}</p>
            </div>
            <div>
              <span className="uppercase tracking-wider text-[#8B7D6B]">Color</span>
              <p className="mt-1 font-medium text-[#141210]">{product.color}</p>
            </div>
          </div>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between text-xs uppercase tracking-wider">
              <span className="font-semibold text-[#141210]">Select Size / Format</span>
              <span className="text-[#9E7B3B]">Ready-to-Wear &amp; Unstitched</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {product.sizes.map((size) => (
                <button
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`rounded-md border px-4 py-2 text-xs font-semibold transition ${
                    selectedSize === size
                      ? "border-[#141210] bg-[#141210] text-[#C5A059]"
                      : "border-[#D8CEB8] bg-white text-[#141210] hover:border-[#C5A059]"
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Stitching Note */}
          <div className="mt-5">
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#141210]">
              Custom Tailoring / Sleeve Note (Optional)
            </label>
            <input
              type="text"
              value={stitchingNote}
              onChange={(e) => setStitchingNote(e.target.value)}
              placeholder="e.g., Long sleeves, 42-inch shirt length, or custom neckline"
              className="mt-2 w-full rounded-md border border-[#D8CEB8] bg-white px-3.5 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          {/* Quantity + Add to Bag */}
          <div className="mt-7 flex flex-wrap gap-3">
            <div className="flex items-center rounded-md border border-[#D8CEB8] bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3 text-sm font-semibold"
              >
                -
              </button>
              <span className="px-3 text-sm font-semibold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => q + 1)}
                className="px-4 py-3 text-sm font-semibold"
              >
                +
              </button>
            </div>

            <button
              onClick={handleAddToCart}
              className="flex flex-1 items-center justify-center gap-2 rounded-md bg-[#141210] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059] transition hover:bg-[#2A2520]"
            >
              <ShoppingBag className="h-4 w-4" />
              Add to Shopping Bag
            </button>

            <button
              onClick={() => toggleWishlist(product.slug)}
              className="flex items-center justify-center rounded-md border border-[#D8CEB8] bg-white px-4 py-3 text-[#141210] transition hover:border-[#C5A059]"
              aria-label="Save to Wishlist"
            >
              <Heart
                className={`h-5 w-5 ${isWishlisted ? "fill-[#C5A059] text-[#C5A059]" : ""}`}
              />
            </button>
          </div>

          {/* Guarantees */}
          <div className="mt-8 space-y-2.5 border-t border-[#E8E0CE] pt-6 text-xs text-[#6E655C]">
            <p className="flex items-center gap-2">
              <Truck className="h-4 w-4 text-[#9E7B3B]" />
              Complimentary Express Shipping on orders over $200
            </p>
            <p className="flex items-center gap-2">
              <Check className="h-4 w-4 text-[#9E7B3B]" />
              100% Authentic Pakistani Designer Craftsmanship
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#9E7B3B]" />
              Instant order confirmation &amp; tracking via Gmail
            </p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-16 border-t border-[#E8E0CE] pt-12">
        <h2 className="font-serif text-3xl font-medium text-[#141210]">Customer Reviews</h2>

        <div className="mt-8 grid gap-8 lg:grid-cols-3">
          <div className="rounded-xl border border-[#E8E0CE] bg-white p-6">
            <h3 className="font-serif text-xl text-[#141210]">Write a Review</h3>
            {user ? (
              <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                    Rating
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                  >
                    <option value={5}>5 Stars — Exceptional</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Poor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
                    Your Experience
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share how the fabric, embroidery, and US fit felt..."
                    className="mt-1 w-full rounded border border-[#D8CEB8] px-3 py-2 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="w-full rounded bg-[#141210] py-2.5 text-xs font-semibold uppercase tracking-widest text-[#C5A059] disabled:opacity-60"
                >
                  {submittingReview ? "Submitting..." : "Submit Review"}
                </button>
              </form>
            ) : (
              <p className="mt-3 text-sm text-[#6E655C]">
                Please{" "}
                <Link href="/login" className="font-semibold text-[#9E7B3B] underline">
                  sign in
                </Link>{" "}
                to leave a verified customer review.
              </p>
            )}
          </div>

          <div className="space-y-4 lg:col-span-2">
            {!product.reviews || product.reviews.length === 0 ? (
              <div className="rounded-xl border border-[#E8E0CE] bg-white p-6 text-sm text-[#7A7167]">
                No written reviews yet. Be the first to review this ensemble!
              </div>
            ) : (
              product.reviews.map((rev, idx) => (
                <div key={idx} className="rounded-xl border border-[#E8E0CE] bg-white p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#141210]">{rev.userName}</span>
                    <span className="flex items-center gap-1 text-xs text-[#9E7B3B]">
                      <Star className="h-3.5 w-3.5 fill-[#C5A059] text-[#C5A059]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#4A443E]">{rev.comment}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
