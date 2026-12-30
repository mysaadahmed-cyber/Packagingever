import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ProductImage } from "@/db/schema";

export function ProductCard({
  product,
}: {
  product: {
    id: number;
    name: string;
    slug: string;
    shortDescription: string;
    images: ProductImage[];
    minOrderQty: number;
    turnaroundDays: string;
  };
}) {
  const hero = product.images[0] || {
    url: "/images/hero-packaging.jpg",
    alt: product.name,
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#E6E3DC] bg-white transition duration-200 hover:-translate-y-0.5 hover:border-[#C7BFA9] hover:shadow-md">
      <Link href={`/products/${product.slug}`} className="block overflow-hidden bg-[#F5EFE6]">
        <img
          src={hero.url}
          alt={hero.alt || product.name}
          loading="lazy"
          width={640}
          height={480}
          className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-[#8F4F16]">
          <span>MOQ {product.minOrderQty}</span>
          <span aria-hidden="true">&bull;</span>
          <span>{product.turnaroundDays}</span>
        </div>
        <h3 className="font-display text-lg font-semibold leading-snug text-[#0F2922]">
          <Link href={`/products/${product.slug}`} className="hover:text-[#B86B26]">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm text-[#525753]">
          {product.shortDescription}
        </p>
        <div className="mt-4 flex items-center justify-between border-t border-[#F0EDE7] pt-3.5 text-xs font-semibold">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex items-center gap-1 text-[#0F2922] transition group-hover:text-[#B86B26]"
          >
            <span>Configure Custom Size</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <span className="text-[#6B706B]">Custom Quote</span>
        </div>
      </div>
    </article>
  );
}
