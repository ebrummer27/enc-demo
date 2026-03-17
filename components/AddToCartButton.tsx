"use client";

import { useCart } from "@/context/CartContext";

type Props = {
  variantId: string;
  title: string;
};

export default function AddToCartButton({ variantId, title }: Props) {
  const { addToCart, isLoading } = useCart();

  return (
    <button
      onClick={() => addToCart(variantId)}
      disabled={isLoading}
      aria-label={`Add ${title} to cart`}
      className="font-body w-full bg-stone-900 text-white text-[11px] font-bold tracking-widest uppercase py-4 rounded-full hover:bg-stone-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? "Adding…" : "Add to Cart"}
    </button>
  );
}
