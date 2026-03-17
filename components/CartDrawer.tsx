"use client";

import Image from "next/image";
import { useCart } from "@/context/CartContext";

export default function CartDrawer() {
  const { cart, cartTotal, removeFromCart, isLoading, isCartOpen, setIsCartOpen } =
    useCart();

  const close = () => setIsCartOpen(false);
  const lines = cart?.lines ?? [];

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={close}
        className={`fixed inset-0 bg-black/30 z-40 transition-opacity duration-300 ${
          isCartOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <div
        role="dialog"
        aria-label="Shopping cart"
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-[#F5F0EB] z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          isCartOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-stone-200">
          <h2 className="text-sm font-bold uppercase tracking-widest text-stone-900">
            Your Cart
            {lines.length > 0 && (
              <span className="ml-2 font-normal text-stone-400">
                ({lines.reduce((s, l) => s + l.quantity, 0)})
              </span>
            )}
          </h2>
          <button
            onClick={close}
            aria-label="Close cart"
            className="text-stone-500 hover:text-stone-900 transition-colors p-1"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Line items */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {lines.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-center">
              <svg className="w-10 h-10 text-stone-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
              </svg>
              <p className="text-sm text-stone-400">Your cart is empty</p>
            </div>
          ) : (
            <ul className="flex flex-col divide-y divide-stone-200">
              {lines.map((line) => {
                const { merchandise } = line;
                const linePrice = new Intl.NumberFormat("en-US", {
                  style: "currency",
                  currency: merchandise.price.currencyCode,
                }).format(parseFloat(merchandise.price.amount) * line.quantity);

                return (
                  <li key={line.id} className="flex gap-4 py-4">
                    {/* Image */}
                    <div className="relative w-16 h-16 rounded-xl bg-[#EDEAE6] shrink-0 overflow-hidden">
                      {merchandise.product.featuredImage ? (
                        <Image
                          src={merchandise.product.featuredImage.url}
                          alt={merchandise.product.featuredImage.altText ?? merchandise.product.title}
                          fill
                          className="object-contain p-1"
                          sizes="64px"
                        />
                      ) : (
                        <div className="w-full h-full bg-stone-100" />
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex flex-col justify-between flex-1 min-w-0">
                      <div>
                        <p className="text-[12px] font-semibold uppercase tracking-wide text-stone-900 truncate">
                          {merchandise.product.title}
                        </p>
                        {merchandise.title !== "Default Title" && (
                          <p className="text-[11px] text-stone-400 mt-0.5">
                            {merchandise.title}
                          </p>
                        )}
                        <p className="text-[11px] text-stone-500 mt-0.5">
                          Qty {line.quantity}
                        </p>
                      </div>
                      <button
                        onClick={() => removeFromCart(line.id)}
                        disabled={isLoading}
                        className="text-[10px] text-stone-400 hover:text-stone-700 transition-colors self-start tracking-wide uppercase"
                      >
                        Remove
                      </button>
                    </div>

                    {/* Price */}
                    <p className="text-[13px] font-semibold text-stone-900 shrink-0">
                      {linePrice}
                    </p>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        {lines.length > 0 && (
          <div className="px-6 py-6 border-t border-stone-200 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <span className="text-[11px] uppercase tracking-widest text-stone-500">
                Subtotal
              </span>
              <span className="text-sm font-semibold text-stone-900">{cartTotal}</span>
            </div>

            <a
              href={cart?.checkoutUrl ?? "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full bg-stone-900 text-white text-[12px] font-medium tracking-widest uppercase py-4 rounded-full text-center hover:bg-stone-700 transition-colors"
            >
              Checkout
            </a>

            <button
              onClick={close}
              className="text-[11px] text-stone-400 hover:text-stone-700 transition-colors text-center tracking-wide uppercase"
            >
              Continue Shopping
            </button>
          </div>
        )}
      </div>
    </>
  );
}
