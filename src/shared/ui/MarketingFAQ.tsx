"use client"

import { useState } from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/shared/utils"
import { FadeIn } from "@/shared/ui/FadeIn"

const faqs = [
  {
    question: "What is inventory management software?",
    answer:
      "Inventory management software helps you track how many products you have, where they are, and when to reorder. Instead of using spreadsheets or pen and paper, you get a realtime dashboard that updates automatically every time stock moves in or out.",
  },
  {
    question: "Do I need barcode scanners to use this?",
    answer:
      "No. You can enter products manually by typing the name and SKU. Barcode scanning is optional — it just makes things faster. You can use your phone's camera as a scanner; no expensive hardware required.",
  },
  {
    question: "Can I use it on my phone?",
    answer:
      "Yes. The app is fully responsive and works on desktop, tablet, and mobile. You can scan barcodes, check stock, and record movements directly from your phone.",
  },
  {
    question: "Is my data secure?",
    answer:
      "Yes. Your data is encrypted in transit and at rest. We use Supabase (built on PostgreSQL) for storage — the same database technology used by major enterprises. Each store's data is completely isolated from others.",
  },
  {
    question: "Can I manage thousands of products?",
    answer:
      "Absolutely. The system is built with PostgreSQL and is designed to handle hundreds of thousands of products and millions of transactions without slowing down. Search is fast, filters are instant, and the dashboard loads in milliseconds.",
  },
  {
    question: "Can I have multiple users for my store?",
    answer:
      "Yes. Multiple team members can access the same store's data. Each person logs in with their own account, and all changes are tracked with an audit trail showing who did what and when.",
  },
  {
    question: "How do I import my existing products?",
    answer:
      "You can add products one by one or in bulk. Bulk import is coming soon — for now, manual entry keeps your data clean and accurate from day one.",
  },
  {
    question: "Is there a free trial?",
    answer:
      "Yes. Create a free account and start using the full system immediately. No credit card required.",
  },
]

export function MarketingFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null)

  return (
    <section id="faq" className="relative py-24 sm:py-32 bg-gray-50/50">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Frequently asked questions
          </h2>
          <p className="mt-4 text-lg text-gray-500">
            Everything you need to know about the product.
          </p>
        </FadeIn>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <FadeIn key={i} delay={i * 30}>
              <div className="rounded-2xl border border-gray-200 bg-white overflow-hidden">
                <button
                  type="button"
                  id={`faq-button-${i}`}
                  onClick={() => setOpenIndex(openIndex === i ? null : i)}
                  className="flex items-center justify-between w-full px-6 py-4 text-left text-sm font-medium text-gray-900 hover:bg-gray-50 transition-colors"
                  aria-expanded={openIndex === i}
                  aria-controls={`faq-panel-${i}`}
                >
                  <span>{faq.question}</span>
                  <ChevronDown
                    className={cn(
                      "h-4 w-4 text-gray-400 transition-transform duration-200 flex-shrink-0 ml-4",
                      openIndex === i && "rotate-180",
                    )}
                  />
                </button>
                <div
                  className={cn(
                    "grid transition-all duration-200",
                    openIndex === i ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
                  )}
                >
                  <div className="overflow-hidden" id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-button-${i}`}>
                    <p className="px-6 pb-4 text-sm text-gray-500 leading-relaxed">{faq.answer}</p>
                  </div>
                </div>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
