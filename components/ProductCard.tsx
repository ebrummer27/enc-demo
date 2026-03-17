import Image from "next/image";
import Link from "next/link";
import type { ShopifyProduct } from "@/lib/shopify";

type Props = {
  product: ShopifyProduct;
  badge?: string;
};

function StarRating({ rating, count }: { rating: number; count: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = rating >= star;
        const half = !filled && rating >= star - 0.5;

        return (
          <svg
            key={star}
            className="w-3.5 h-3.5"
            viewBox="0 0 20 20"
            aria-hidden="true"
          >
            {half ? (
              <>
                <defs>
                  <linearGradient id={`half-${star}`}>
                    <stop offset="50%" stopColor="#c8a96e" />
                    <stop offset="50%" stopColor="#e0d4be" />
                  </linearGradient>
                </defs>
                <path
                  fill={`url(#half-${star})`}
                  d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.54 1.118L10 15.347l-3.349 2.678c-.785.57-1.84-.197-1.54-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.663 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.05 2.927z"
                />
              </>
            ) : (
              <path
                fill={filled ? "#c8a96e" : "#e0d4be"}
                d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.37 2.448a1 1 0 00-.364 1.118l1.286 3.957c.3.921-.755 1.688-1.54 1.118L10 15.347l-3.349 2.678c-.785.57-1.84-.197-1.54-1.118l1.286-3.957a1 1 0 00-.364-1.118L2.663 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69L9.05 2.927z"
              />
            )}
          </svg>
        );
      })}
      <span className="ml-1.5 text-[11px] text-stone-500">
        ({count.toLocaleString()})
      </span>
    </div>
  );
}

export default function ProductCard({ product, badge }: Props) {
  const image = product.images[0];
  const { amount, currencyCode } = product.priceRange.minVariantPrice;
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(parseFloat(amount));

  // Derive short category label from the last word of the product title
  const shortLabel =
    product.title.split(" ").pop()?.toLowerCase() ?? product.handle;

  return (
    <Link
      href={`/products/${product.handle}`}
      className="bg-[#EDEAE6] rounded-2xl p-5 flex flex-col hover:opacity-90 transition-opacity"
    >

      {/* Top row: category label + badge */}
      <div className="flex items-start justify-between mb-2">
        <span className="font-heading text-5xl font-black text-stone-800 leading-none lowercase">
          {shortLabel}
        </span>
        {badge && (
          <span className="bg-stone-700 text-white text-[10px] font-medium tracking-wide px-3 py-1.5 rounded-full whitespace-nowrap">
            {badge}
          </span>
        )}
      </div>

      {/* Product image */}
      <div className="relative h-64 my-4">
        {image ? (
          <Image
            src={image.url}
            alt={image.altText ?? product.title}
            fill
            className="object-contain"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-stone-400 text-sm">
            No image
          </div>
        )}
      </div>

      {/* Bottom info */}
      <div className="flex flex-col gap-1.5 mt-auto pt-2">
        <StarRating rating={4.5} count={6894} />

        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-heading text-[13px] font-bold uppercase tracking-[-0.02em] text-stone-900 leading-snug">
            {product.title}
          </h2>
          <span className="text-[13px] font-bold text-stone-900 shrink-0">
            {price}
          </span>
        </div>

        <p className="text-[12px] text-stone-500 truncate">
          {product.description}
        </p>
      </div>
    </Link>
  );
}
