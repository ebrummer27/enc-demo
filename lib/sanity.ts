import { createClient } from "next-sanity";
import type { SanityClient } from "next-sanity";

export const sanityClient: SanityClient = createClient({
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production",
  apiVersion: "2024-10-01",
  useCdn: process.env.NODE_ENV === "production",
});

export type BrandValuesTab = {
  _key: string;
  tabLabel: string;
  tabContent: import("@portabletext/types").PortableTextBlock[];
};

export type BrandValuesImage = {
  url: string;
  alt: string | null;
};

export type BrandValuesDocument = {
  _id: string;
  title: string;
  image: BrandValuesImage | null;
  tabs: BrandValuesTab[];
};

export async function getBrandValues(): Promise<BrandValuesDocument | null> {
  return sanityClient.fetch(
    `*[_type == "brandValues"][0]{
      _id,
      title,
      "image": image{
        "url": asset->url,
        "alt": asset->altText
      },
      tabs
    }`,
    {},
    { next: { revalidate: 60 } }
  );
}
