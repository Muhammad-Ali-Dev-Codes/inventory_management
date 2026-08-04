"use client"

import { Truck, ArrowDownToLine, PackageCheck, ShoppingCart, ArrowUpFromLine, LayoutDashboard } from "lucide-react"
import { FadeIn } from "@/shared/ui/FadeIn"

const steps = [
  {
    icon: Truck,
    title: "Add Suppliers",
    description: "Store your supplier details — name, contact, email, phone. Everything in one place.",
  },
  {
    icon: ArrowDownToLine,
    title: "Record Stock In",
    description: "Receive products from suppliers. Scan barcodes or enter manually. Quantity updates automatically.",
  },
  {
    icon: PackageCheck,
    title: "Inventory Updated",
    description: "Stock levels adjust in realtime. No manual counting, no spreadsheet errors.",
  },
  {
    icon: ShoppingCart,
    title: "Make Sales",
    description: "Deduct stock as items are sold. Every transaction is recorded for accurate tracking.",
  },
  {
    icon: ArrowUpFromLine,
    title: "Track Stock Out",
    description: "Returns, damages, adjustments — all movements logged with an immutable audit trail.",
  },
  {
    icon: LayoutDashboard,
    title: "Dashboard Updates",
    description: "See everything at a glance. Top products, low stock alerts, and daily activity.",
  },
]

export function MarketingHowItWorks() {
  return (
    <section id="how-it-works" className="relative py-24 sm:py-32 bg-gray-50/50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <FadeIn className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            How it works
          </h2>
          <p className="mt-4 text-lg text-gray-500">
            A simple workflow that matches how your business already operates.
          </p>
        </FadeIn>

        {/* Workflow Steps */}
        <div className="relative">
          {/* Connecting line (desktop) */}
          <div className="hidden lg:block absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 -translate-y-1/2" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 lg:gap-4">
            {steps.map((step, i) => (
              <FadeIn
                key={step.title}
                delay={i * 100}
                className="relative flex flex-col items-center text-center"
              >
                {/* Step number */}
                <div className="relative z-10 flex items-center justify-center w-12 h-12 rounded-full bg-brand-600 text-white text-sm font-bold mb-4 shadow-md">
                  {i + 1}
                </div>
                {/* Icon */}
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-brand-50 text-brand-600 mb-3">
                  <step.icon className="h-5 w-5" />
                </div>
                <h3 className="text-sm font-semibold text-gray-900 mb-1">{step.title}</h3>
                <p className="text-xs text-gray-500 leading-relaxed max-w-[200px]">{step.description}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
