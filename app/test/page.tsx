import { getProducts } from "@/lib/shopify";

export default async function TestPage() {
  let products;
  let error: string | null = null;

  try {
    products = await getProducts(10);
  } catch (e) {
    error = e instanceof Error ? e.message : "Unknown error";
  }

  return (
    <main style={{ fontFamily: "monospace", padding: "2rem" }}>
      <h1>Shopify Connection Test</h1>
      {error ? (
        <p style={{ color: "red" }}>Error: {error}</p>
      ) : (
        <>
          <p style={{ color: "green" }}>
            Connected — {products?.length ?? 0} products returned
          </p>
          <ul>
            {products?.map((product) => (
              <li key={product.handle}>{product.title}</li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
