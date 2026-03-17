import FeaturedProducts from "@/components/FeaturedProducts";
import BrandValues from "@/components/BrandValues";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#F5F0EB]">
      <FeaturedProducts />
      <BrandValues />
    </main>
  );
}
