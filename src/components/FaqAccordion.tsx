import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/db/schema";

export function FaqAccordion({
  faqs,
  heading = "Frequently Asked Questions",
}: {
  faqs: FaqItem[];
  heading?: string;
}) {
  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="space-y-5">
      <h2 className="font-display text-2xl font-semibold tracking-tight text-[#0F2922] sm:text-3xl">
        {heading}
      </h2>
      <div className="divide-y divide-[#E6E3DC] rounded-2xl border border-[#E6E3DC] bg-white">
        {faqs.map((faq, idx) => (
          <details key={idx} className="group p-5 sm:p-6">
            <summary className="flex cursor-pointer items-center justify-between gap-4 text-left text-base font-semibold text-[#0F2922]">
              <span>{faq.question}</span>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-[#B86B26] transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <p className="mt-3 pr-8 text-sm leading-relaxed text-[#525753]">
              {faq.answer}
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
