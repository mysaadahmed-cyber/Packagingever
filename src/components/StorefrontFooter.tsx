import Link from "next/link";
import { Box, Mail, MapPin, Phone } from "lucide-react";

interface FooterProps {
  settings: {
    brandName: string;
    tagline: string;
    phone: string;
    whatsapp: string;
    email: string;
    usAddress: string;
    caAddress: string;
    logoUrl: string;
  };
  industries: Array<{ id: number; name: string; slug: string }>;
  boxStyles: Array<{ id: number; name: string; slug: string }>;
}

export function StorefrontFooter({ settings, industries, boxStyles }: FooterProps) {
  const year = new Date().getFullYear();
  const whatsappClean = settings.whatsapp.replace(/[^\d]/g, "");

  return (
    <footer className="border-t border-[#213E35] bg-[#0F2922] text-[#E5E0D6]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5">
              {settings.logoUrl ? (
                <img
                  src={settings.logoUrl}
                  alt={`${settings.brandName} logo`}
                  loading="lazy"
                  className="h-8 w-auto"
                />
              ) : (
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C87A2B] text-white">
                  <Box className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              <span className="font-display text-xl font-semibold text-white">
                {settings.brandName}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#C9C4B8]">
              {settings.tagline}. 100% custom-engineered dimensions with free structural dielines and
              direct delivery across the United States and Canada.
            </p>
            <div className="space-y-2 text-sm text-[#D7D2C6]">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                <span>{settings.usAddress}</span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#D8944F]" aria-hidden="true" />
                <span>{settings.caAddress}</span>
              </p>
            </div>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#D8944F]">
              Boxes by Industry
            </h2>
            <ul className="space-y-2.5 text-sm">
              {industries.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/boxes-by-industry/${cat.slug}`}
                    className="text-[#D7D2C6] transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#D8944F]">
              Popular Box Styles
            </h2>
            <ul className="space-y-2.5 text-sm">
              {boxStyles.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/boxes-by-style/${cat.slug}`}
                    className="text-[#D7D2C6] transition hover:text-white"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="mb-4 text-xs font-semibold uppercase tracking-widest text-[#D8944F]">
              Quotes &amp; Support (USA &amp; Canada)
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={`tel:${settings.phone.replace(/[^+\d]/g, "")}`}
                  className="inline-flex items-center gap-2 text-[#D7D2C6] transition hover:text-white"
                >
                  <Phone className="h-4 w-4 text-[#D8944F]" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2 text-[#D7D2C6] transition hover:text-white"
                >
                  <Mail className="h-4 w-4 text-[#D8944F]" aria-hidden="true" />
                  <span>{settings.email}</span>
                </a>
              </li>
              {whatsappClean && (
                <li>
                  <a
                    href={`https://wa.me/${whatsappClean}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center rounded-md border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10"
                  >
                    Chat on WhatsApp
                  </a>
                </li>
              )}
              <li className="pt-2">
                <Link href="/quote" className="text-[#D8944F] hover:underline">
                  Request a Custom Box Quote &rarr;
                </Link>
              </li>
              <li>
                <Link href="/track-order" className="text-[#D7D2C6] hover:text-white">
                  Track Existing Quote / Order
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-[#D7D2C6] hover:text-white">
                  Packaging Knowledge Center
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#A8A49B] sm:flex-row">
          <p>
            &copy; {year} {settings.brandName}. Custom Packaging Manufacturer Serving USA &amp; Canada.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <Link href="/sitemap.xml" className="hover:text-white">
              Sitemap
            </Link>
            <Link href="/llms.txt" className="hover:text-white">
              AI Catalog (llms.txt)
            </Link>
            <Link href="/admin" className="hover:text-white">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
