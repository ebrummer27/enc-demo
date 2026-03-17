"use client";

import { useState } from "react";
import Image from "next/image";
import { PortableText } from "@portabletext/react";
import type { BrandValuesTab, BrandValuesImage } from "@/lib/sanity";

type Props = {
  tabs: BrandValuesTab[];
  image: BrandValuesImage | null;
};

const portableTextComponents = {
  block: {
    normal: ({ children }: { children?: React.ReactNode }) => (
      <p className="font-heading text-[1.6rem] leading-snug font-medium text-stone-700 max-w-sm">
        {children}
      </p>
    ),
  },
  marks: {
    strong: ({ children }: { children?: React.ReactNode }) => (
      <strong className="font-bold text-stone-900">{children}</strong>
    ),
    em: ({ children }: { children?: React.ReactNode }) => (
      <em>{children}</em>
    ),
  },
};

export default function BrandValuesClient({ tabs, image }: Props) {
  const [activeKey, setActiveKey] = useState(tabs[0]?._key ?? "");
  const active = tabs.find((t) => t._key === activeKey) ?? tabs[0];

  if (!active) return null;

  return (
    <section className="grid grid-cols-1 md:grid-cols-2 min-h-[640px]">
      {/* Left column */}
      <div className="bg-[#EDEAE6] flex flex-col justify-between px-10 pt-12 pb-0">
        {/* Top: tab content */}
        <div key={activeKey} className="flex flex-col gap-7 animate-fade-in">
          <PortableText
            value={active.tabContent}
            components={portableTextComponents}
          />
        </div>

        {/* Bottom: tab list */}
        <ul className="flex flex-col mt-12">
          {tabs.map((tab) => {
            const isActive = tab._key === activeKey;
            return (
              <li key={tab._key} className="border-t border-stone-300 last:border-b">
                <button
                  onClick={() => setActiveKey(tab._key)}
                  className={`w-full text-left py-5 text-[1.05rem] font-bold tracking-wide lowercase transition-colors ${
                    isActive
                      ? "text-stone-900"
                      : "text-stone-400 hover:text-stone-700"
                  }`}
                >
                  {tab.tabLabel}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Right column: image */}
      <div className="relative bg-[#EDEAE6] min-h-[400px] md:min-h-0 overflow-hidden">
        {image?.url ? (
          <Image
            src={image.url}
            alt={image.alt ?? "Brand values"}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-pink-100 via-pink-200 to-pink-300 flex items-center justify-center">
            <span className="text-white/60 text-xs tracking-widest uppercase">
              Add image in Studio
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
