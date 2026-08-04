"use client"

import { Package, ScanLine, QrCode, ArrowDownToLine, ArrowUpFromLine, LayoutDashboard, FileText, Bell, Smartphone } from "lucide-react"
import { FadeIn } from "@/shared/ui/FadeIn"

const features = [
  {
    icon: Package,
    title: "Manual Product Entry",
    description: "Add products one by one or in bulk. SKU, name, price, barcode — everything you need.",
  },
  {
    icon: ScanLine,
    title: "Barcode Scanning",
    description: "Scan barcodes with any camera. No expensive hardware required.",
  },
  {
    icon: QrCode,
    title: "QR Scanning",
    description: "Generate and scan QR codes for quick product lookups.",
  },
  {
    icon: ArrowDownToLine,
    title: "Stock In",
    description: "Record incoming stock from suppliers. Auto-updates inventory levels.",
  },
  {
    icon: ArrowUpFromLine,
    title: "Stock Out",
    description: "Track sales, returns, and adjustments. Maintain an accurate audit trail.",
  },
  {
    icon: LayoutDashboard,
    title: "Realtime Dashboard",
    description: "See your top products, low stock alerts, and recent activity at a glance.",
  },
  {
    icon: FileText,
    title: "Reports & Analytics",
    description: "Understand trends, identify slow movers, and make data-driven decisions.",
  },
  {
    icon: Bell,
    title: "Low Stock Alerts",
    description: "Get notified before you run out. Never lose a sale due to empty shelves.",
  },
  {
    icon: Smartphone,
    title: "Responsive Design",
    description: "Works on desktop, tablet, and phone. Manage inventory from anywhere.",
  },
]

export function MarketingFeatures() {
  return (
    <section id="features" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <FadeIn className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 tracking-tight">
            Everything you need to manage inventory
          </h2>
          <p className="mt-4 text-lg text-gray-500">
            From receiving stock to generating reports — one tool replaces your spreadsheet, notebook, and sticky notes.
          </p>
        </FadeIn>

        {/* Feature Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => (
            <FadeIn
              key={feature.title}
              delay={i * 50}
              className="group relative p-6 rounded-2xl border border-gray-100 bg-white hover:shadow-lg hover:border-gray-200 transition-all duration-300"
            >
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 mb-4 group-hover:bg-brand-100 transition-colors">
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold text-gray-900 mb-2">{feature.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
            </FadeIn>
          ))}
        </div>
      </div>
    </section>
  )
}
