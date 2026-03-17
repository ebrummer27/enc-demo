"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import {
  getCart,
  cartCreate,
  cartLinesAdd,
  cartLinesRemove,
  type ShopifyCart,
  type CartLineInput,
} from "@/lib/shopify";

const CART_ID_KEY = "shopify_cart_id";

type CartContextValue = {
  cart: ShopifyCart | null;
  addToCart: (variantId: string, quantity?: number) => Promise<void>;
  removeFromCart: (lineId: string) => Promise<void>;
  cartItemCount: number;
  cartTotal: string;
  isLoading: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<ShopifyCart | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    const cartId = localStorage.getItem(CART_ID_KEY);
    if (!cartId) return;

    getCart(cartId)
      .then((existing) => {
        if (existing) {
          setCart(existing);
        } else {
          localStorage.removeItem(CART_ID_KEY);
        }
      })
      .catch(() => localStorage.removeItem(CART_ID_KEY));
  }, []);

  const addToCart = useCallback(
    async (variantId: string, quantity = 1) => {
      setIsLoading(true);
      try {
        const lines: CartLineInput[] = [{ merchandiseId: variantId, quantity }];
        let updated: ShopifyCart;

        if (cart) {
          updated = await cartLinesAdd(cart.id, lines);
        } else {
          updated = await cartCreate(lines);
          localStorage.setItem(CART_ID_KEY, updated.id);
        }

        setCart(updated);
        setIsCartOpen(true);
      } finally {
        setIsLoading(false);
      }
    },
    [cart]
  );

  const removeFromCart = useCallback(
    async (lineId: string) => {
      if (!cart) return;
      setIsLoading(true);
      try {
        const updated = await cartLinesRemove(cart.id, [lineId]);
        setCart(updated);
      } finally {
        setIsLoading(false);
      }
    },
    [cart]
  );

  const cartItemCount =
    cart?.lines.reduce((sum, line) => sum + line.quantity, 0) ?? 0;

  const cartTotal = cart
    ? new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: cart.cost.totalAmount.currencyCode,
      }).format(parseFloat(cart.cost.totalAmount.amount))
    : "$0.00";

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        cartItemCount,
        cartTotal,
        isLoading,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within a CartProvider");
  return ctx;
}
