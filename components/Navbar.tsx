"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import CartDrawer from "@/components/CartDrawer";

export default function Navbar() {
  const { cartItemCount, setIsCartOpen } = useCart();

  const [visible, setVisible] = useState(true);
  const [scrolled, setScrolled] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentY = window.scrollY;
      const direction = currentY < lastScrollY.current ? "up" : "down";

      setVisible(direction === "up" || currentY < 10);
      setScrolled(currentY > 10);

      lastScrollY.current = currentY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const linkClass =
    "font-body text-[11px] font-bold tracking-widest uppercase text-stone-600 hover:text-stone-900 transition-colors";

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-30 transition-all duration-300 ease-in-out
          ${visible ? "translate-y-0" : "-translate-y-full"}
          ${scrolled ? "bg-white shadow-sm" : "bg-transparent"}
        `}
      >
        <nav className="relative flex items-center justify-between px-8 py-5">

          {/* Left: nav links */}
          <ul className="flex items-center gap-8">
            {["Shop", "About", "Futures"].map((link) => (
              <li key={link}>
                <a href="#" className={linkClass}>{link}</a>
              </li>
            ))}
          </ul>

          {/* Center: logo */}
          <a
            href="/"
            className="absolute left-1/2 -translate-x-1/2"
            aria-label="Home"
          >
            <Image
              src="/logo.png"
              alt="Rhode"
              width={120}
              height={32}
              className="h-7 w-auto object-contain"
              priority
            />
          </a>

          {/* Right: search, account, cart */}
          <div className="flex items-center gap-8">
            <a href="#" className={linkClass}>Search</a>
            <a href="#" className={linkClass}>Account</a>
            <button
              onClick={() => setIsCartOpen(true)}
              className={linkClass}
              aria-label="Open cart"
            >
              Cart ({cartItemCount})
            </button>
          </div>

        </nav>
      </header>

      {/* Spacer for fixed navbar */}
      <div className="h-[72px]" aria-hidden="true" />

      <CartDrawer />
    </>
  );
}
