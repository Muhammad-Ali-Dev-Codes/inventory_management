"use client"

import { Clock, ShieldCheck, RefreshCw, Smartphone, Blocks, FileText } from "lucide-react"
import { FadeIn } from "@/shared/ui/FadeIn"

const benefits = [
  {
    icon: Clock,
    title: "Save Time",
    description: "Stop manual counting and spreadsheet updates. Add products in seconds, track stock in realtime.",
  },
  {
    icon: ShieldCheck,
    title: "Reduce Errors",
    description: "Barcode scanning and automated calculations eliminate human error. Your stock numbers are always accurate.",
  },
  {
    icon: RefreshCw,
    title: "Realtime Tracking",
    description: "Every stock movement updates instantly. No more wondering what your current stock actually is.",
  },
  {
    icon: Smartphone,
    title: "Mobile Friendly",
    description: "Works on any device. Scan barcodes with your phone, check stock from the sales floor.",
  },
  {
    icon: Blocks,
    title: "Easy to Use",
    description: "Designed for non-technical users. If you can use a spreadsheet, you can use Inventory.",
  },
  {
    icon: FileText,
    title: "Professional Reports",
    description: "Generate reports for suppliers, investors, or your own analysis. Data you can trust.",
  },
]

export function MarketingBenefits() {
  return (
    <section id="benefits" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <FadeIn className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Why switch from spreadsheets?
          </h2>
          <p className="mt-4 text-lg text-gray-500">
            Spreadsheets were never designed for inventory. Here is what you gain by using purpose-built software.
          </p>
        </FadeIn>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {benefits.map((benefit, i) => (
            <FadeIn
              key={benefit.title}
              delay={i * 50}
              direction="left"
              className="flex gap-5"
            >
              <div className="flex-shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-accent-50 text-accent-600">
                <benefit.icon className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-semibold text-gray-900 mb-1">{benefit.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{benefit.description}</p>
              </div>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
