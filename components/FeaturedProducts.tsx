import { getProducts } from "@/lib/shopify";
import ProductCard from "@/components/ProductCard";

export default async function FeaturedProducts() {
  const products = await getProducts(3);

  return (
    <section className="w-full px-4 py-8">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {products.map((product, index) => (
          <ProductCard
            key={product.handle}
            product={product}
            badge={index === 0 ? "Last chance" : undefined}
          />
        ))}
      </div>
    </section>
  );
}
