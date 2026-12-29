import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";

/** Logo oficial da Cyber Store (public/brand/logo-cyberstore.jpeg). */
export function BrandLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label={siteConfig.name}
      className={`group flex items-center gap-2.5 ${className ?? ""}`}
    >
      <span className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-full shadow-[0_0_18px_rgb(0_216_240/0.45)] ring-1 ring-neon/40 transition-transform duration-300 group-hover:scale-105 group-hover:shadow-[0_0_26px_rgb(0_216_240/0.7)]">
        <Image
          src="/brand/logo-cyberstore.jpeg"
          alt=""
          width={44}
          height={44}
          priority
          className="h-full w-full object-cover"
        />
      </span>
      <span className="hidden text-lg font-extrabold tracking-tight text-grafite sm:block">
        CYBER <span className="text-brand">STORE</span>
      </span>
    </Link>
  );
}
