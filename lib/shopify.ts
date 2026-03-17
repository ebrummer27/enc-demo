import { GraphQLClient, gql } from "graphql-request";

// Prefer NEXT_PUBLIC_ so the module works on both server and client
const domain =
  process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN ??
  process.env.SHOPIFY_STORE_DOMAIN;

const token =
  process.env.NEXT_PUBLIC_SHOPIFY_STOREFRONT_ACCESS_TOKEN ??
  process.env.SHOPIFY_STOREFRONT_ACCESS_TOKEN;

if (!domain) {
  throw new Error("Missing SHOPIFY_STORE_DOMAIN environment variable.");
}

const endpoint = `https://${domain}/api/2024-10/graphql.json`;

const headers: Record<string, string> = {
  "Content-Type": "application/json",
};

if (token) {
  headers["X-Shopify-Storefront-Access-Token"] = token;
}

const shopifyClient = new GraphQLClient(endpoint, { headers });

// ─── Types ────────────────────────────────────────────────────────────────────

export type ShopifyImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};

export type ShopifyProduct = {
  title: string;
  handle: string;
  description: string;
  variantId?: string;
  priceRange: {
    minVariantPrice: {
      amount: string;
      currencyCode: string;
    };
  };
  images: ShopifyImage[];
};

export type CartLineInput = {
  merchandiseId: string;
  quantity: number;
};

export type ShopifyCartLine = {
  id: string;
  quantity: number;
  merchandise: {
    id: string;
    title: string;
    price: { amount: string; currencyCode: string };
    product: {
      title: string;
      handle: string;
      featuredImage: { url: string; altText: string | null } | null;
    };
  };
};

export type ShopifyCart = {
  id: string;
  checkoutUrl: string;
  cost: {
    totalAmount: { amount: string; currencyCode: string };
  };
  lines: ShopifyCartLine[];
};

// ─── Internal raw response types ──────────────────────────────────────────────

type RawNode<T> = { edges: { node: T }[] };

type RawProduct = Omit<ShopifyProduct, "images" | "variantId"> & {
  images: RawNode<ShopifyImage>;
  variants: RawNode<{ id: string }>;
};

type RawCart = Omit<ShopifyCart, "lines"> & {
  lines: RawNode<ShopifyCartLine>;
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeProduct(node: RawProduct): ShopifyProduct {
  return {
    title: node.title,
    handle: node.handle,
    description: node.description,
    variantId: node.variants.edges[0]?.node.id,
    priceRange: node.priceRange,
    images: node.images.edges.map(({ node: img }) => img),
  };
}

function normalizeCart(raw: RawCart): ShopifyCart {
  return {
    id: raw.id,
    checkoutUrl: raw.checkoutUrl,
    cost: raw.cost,
    lines: raw.lines.edges.map(({ node }) => node),
  };
}

// ─── Product fragments & queries ──────────────────────────────────────────────

const PRODUCT_FIELDS = `
  title
  handle
  description
  priceRange {
    minVariantPrice { amount currencyCode }
  }
  variants(first: 1) {
    edges { node { id } }
  }
  images(first: 10) {
    edges {
      node { url altText width height }
    }
  }
`;

const PRODUCTS_QUERY = gql`
  query GetProducts($first: Int!) {
    products(first: $first) {
      edges { node { ${PRODUCT_FIELDS} } }
    }
  }
`;

const PRODUCT_BY_HANDLE_QUERY = gql`
  query GetProductByHandle($handle: String!) {
    product(handle: $handle) { ${PRODUCT_FIELDS} }
  }
`;

export async function getProducts(first = 20): Promise<ShopifyProduct[]> {
  const data = await shopifyClient.request<{
    products: RawNode<RawProduct>;
  }>(PRODUCTS_QUERY, { first });

  return data.products.edges.map(({ node }) => normalizeProduct(node));
}

export async function getProductByHandle(
  handle: string
): Promise<ShopifyProduct | null> {
  const data = await shopifyClient.request<{ product: RawProduct | null }>(
    PRODUCT_BY_HANDLE_QUERY,
    { handle }
  );

  return data.product ? normalizeProduct(data.product) : null;
}

// ─── Cart fragment & operations ───────────────────────────────────────────────

const CART_FIELDS = `
  id
  checkoutUrl
  cost {
    totalAmount { amount currencyCode }
  }
  lines(first: 100) {
    edges {
      node {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            price { amount currencyCode }
            product {
              title
              handle
              featuredImage { url altText }
            }
          }
        }
      }
    }
  }
`;

const GET_CART_QUERY = gql`
  query GetCart($cartId: ID!) {
    cart(id: $cartId) { ${CART_FIELDS} }
  }
`;

const CART_CREATE_MUTATION = gql`
  mutation CartCreate($lines: [CartLineInput!]) {
    cartCreate(input: { lines: $lines }) {
      cart { ${CART_FIELDS} }
    }
  }
`;

const CART_LINES_ADD_MUTATION = gql`
  mutation CartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { ${CART_FIELDS} }
    }
  }
`;

const CART_LINES_REMOVE_MUTATION = gql`
  mutation CartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
      cart { ${CART_FIELDS} }
    }
  }
`;

export async function getCart(cartId: string): Promise<ShopifyCart | null> {
  const data = await shopifyClient.request<{ cart: RawCart | null }>(
    GET_CART_QUERY,
    { cartId }
  );
  return data.cart ? normalizeCart(data.cart) : null;
}

export async function cartCreate(
  lines: CartLineInput[]
): Promise<ShopifyCart> {
  const data = await shopifyClient.request<{
    cartCreate: { cart: RawCart };
  }>(CART_CREATE_MUTATION, { lines });
  return normalizeCart(data.cartCreate.cart);
}

export async function cartLinesAdd(
  cartId: string,
  lines: CartLineInput[]
): Promise<ShopifyCart> {
  const data = await shopifyClient.request<{
    cartLinesAdd: { cart: RawCart };
  }>(CART_LINES_ADD_MUTATION, { cartId, lines });
  return normalizeCart(data.cartLinesAdd.cart);
}

export async function cartLinesRemove(
  cartId: string,
  lineIds: string[]
): Promise<ShopifyCart> {
  const data = await shopifyClient.request<{
    cartLinesRemove: { cart: RawCart };
  }>(CART_LINES_REMOVE_MUTATION, { cartId, lineIds });
  return normalizeCart(data.cartLinesRemove.cart);
}

export default shopifyClient;
