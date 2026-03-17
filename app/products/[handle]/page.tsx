import { notFound } from "next/navigation";
import Image from "next/image";
import { getProductByHandle } from "@/lib/shopify";
import AddToCartButton from "@/components/AddToCartButton";

type Props = {
  params: Promise<{ handle: string }>;
};

export default async function ProductPage({ params }: Props) {
  const { handle } = await params;
  const product = await getProductByHandle(handle);

  if (!product) notFound();

  const { amount, currencyCode } = product.priceRange.minVariantPrice;
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: currencyCode,
  }).format(parseFloat(amount));

  const shortLabel =
    product.title.split(" ").pop()?.toLowerCase() ?? product.handle;

  const [primaryImage, ...thumbImages] = product.images;

  return (
    <main className="min-h-screen bg-[#F5F0EB]">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">

          {/* Images */}
          <div className="flex flex-col gap-3">
            <div className="relative w-full aspect-square bg-[#EDEAE6] rounded-2xl overflow-hidden">
              {primaryImage ? (
                <Image
                  src={primaryImage.url}
                  alt={primaryImage.altText ?? product.title}
                  fill
                  className="object-contain p-8"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-stone-300 text-sm">
                  No image
                </div>
              )}
            </div>

            {thumbImages.length > 0 && (
              <div className="flex gap-3">
                {thumbImages.slice(0, 4).map((img, i) => (
                  <div
                    key={i}
                    className="relative w-20 h-20 bg-[#EDEAE6] rounded-xl overflow-hidden shrink-0"
                  >
                    <Image
                      src={img.url}
                      alt={img.altText ?? product.title}
                      fill
                      className="object-contain p-2"
                      sizes="80px"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-6 pt-2">
            <div>
              <p className="font-heading text-6xl font-black text-stone-800 leading-none lowercase mb-3">
                {shortLabel}
              </p>
              <h1 className="font-heading text-sm font-bold uppercase tracking-[-0.02em] text-stone-900">
                {product.title}
              </h1>
            </div>

            <p className="text-2xl font-semibold text-stone-900">{price}</p>

            <p className="text-sm text-stone-500 leading-relaxed">
              {product.description}
            </p>

            <AddToCartButton
              variantId={product.variantId ?? ""}
              title={product.title}
            />

            <p className="text-[11px] text-stone-400 text-center tracking-wide">
              Free shipping on orders over $50
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}
