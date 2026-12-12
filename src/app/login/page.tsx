"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/context/StoreContext";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser, showToast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        return;
      }
      await refreshUser();
      showToast(`Welcome back, ${data.user.name}!`);
      router.push(data.user.role === "admin" ? "/admin" : "/profile");
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-2xl border border-[#E8E0CE] bg-white p-8 shadow-sm">
        <div className="text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo.png"
            alt="MKT Trading"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h1 className="mt-4 font-serif text-3xl font-medium text-[#141210]">
            Sign In to MKT Trading
          </h1>
          <p className="mt-1 text-xs uppercase tracking-[0.2em] text-[#9E7B3B]">
            Customer &amp; Member Portal
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded border border-red-300 bg-red-50 p-3 text-xs text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#6E655C]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded border border-[#D8CEB8] px-3.5 py-2.5 text-sm focus:border-[#C5A059] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded bg-[#141210] py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#C5A059] transition hover:bg-[#2A2520] disabled:opacity-60"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#6E655C]">
          New to MKT Trading?{" "}
          <Link href="/register" className="font-semibold text-[#9E7B3B] hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </div>
  );
}
