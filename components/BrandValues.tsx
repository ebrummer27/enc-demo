import { getBrandValues } from "@/lib/sanity";
import BrandValuesClient from "@/components/BrandValuesClient";

export default async function BrandValues() {
  const data = await getBrandValues();

  if (!data?.tabs?.length) return null;

  return <BrandValuesClient tabs={data.tabs} image={data.image ?? null} />;
}
