"use client"

import Link from "next/link"
import { ArrowDown, ArrowRight, Package, ScanLine, BarChart3, Bell } from "lucide-react"
import { Button } from "@/shared/ui/Button"
import { FadeIn } from "@/shared/ui/FadeIn"

const floatingIcons = [
  { Icon: Package, delay: 0, x: -120, y: -60, color: "text-brand-500", animName: "float1" },
  { Icon: ScanLine, delay: 1.5, x: 140, y: -40, color: "text-accent-500", animName: "float2" },
  { Icon: BarChart3, delay: 3, x: -100, y: 70, color: "text-brand-500", animName: "float3" },
  { Icon: Bell, delay: 4.5, x: 130, y: 60, color: "text-accent-500", animName: "float4" },
]

export function MarketingHero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      <style>{`
        @keyframes float1 {
          0%, 100% { opacity: 0; transform: translate(-50%, -50%) translate(0, 0); }
          15%, 85% { opacity: 1; transform: translate(-50%, -50%) translate(-120px, -60px); }
        }
        @keyframes float2 {
          0%, 100% { opacity: 0; transform: translate(-50%, -50%) translate(0, 0); }
          15%, 85% { opacity: 1; transform: translate(-50%, -50%) translate(140px, -40px); }
        }
        @keyframes float3 {
          0%, 100% { opacity: 0; transform: translate(-50%, -50%) translate(0, 0); }
          15%, 85% { opacity: 1; transform: translate(-50%, -50%) translate(-100px, 70px); }
        }
        @keyframes float4 {
          0%, 100% { opacity: 0; transform: translate(-50%, -50%) translate(0, 0); }
          15%, 85% { opacity: 1; transform: translate(-50%, -50%) translate(130px, 60px); }
        }
      `}</style>

      {/* Background gradient — matches login page aesthetic */}
      <div className="absolute inset-0 bg-gradient-to-b from-gray-50 via-white to-white" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-b from-brand-50/60 to-transparent rounded-full blur-3xl opacity-70" />
      <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-gradient-to-b from-accent-50/40 to-transparent rounded-full blur-3xl opacity-50" />

      {/* Floating icons */}
      <div className="absolute inset-0 pointer-events-none hidden lg:block">
        {floatingIcons.map(({ Icon, delay, color, animName }) => (
          <div
            key={animName}
            className={`absolute top-1/2 left-1/2 ${color}`}
            style={{
              animation: `${animName} 6s ${delay}s infinite`,
            }}
          >
            <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-white shadow-lg border border-gray-100">
              <Icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <FadeIn>
          {/* Eyebrow badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-100 text-sm font-medium text-brand-600 mb-8">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-500" />
            </span>
            Trusted by small businesses
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight leading-[1.1]">
            Stop guessing.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-accent-600">
              Know your stock.
            </span>
          </h1>

          {/* Subheadline */}
          <p className="mt-6 text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto leading-relaxed">
            The simplest way to track inventory, manage suppliers, and never run out of stock again.
            Built for grocery stores, retail shops, and growing businesses.
          </p>

          {/* CTAs */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button variant="primary" size="lg" rightIcon={<ArrowRight className="h-4 w-4" />}>
                Get Started Free
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button variant="secondary" size="lg" rightIcon={<ArrowDown className="h-4 w-4" />}>
                How It Works
              </Button>
            </a>
          </div>
        </FadeIn>

        {/* Dashboard Preview Placeholder */}
        <FadeIn delay={300} className="mt-16 relative">
          <div className="relative mx-auto max-w-4xl">
            <div className="rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-200/50 overflow-hidden">
              <div className="flex items-center gap-1.5 px-4 py-3 border-b border-gray-100 bg-gray-50/50">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="ml-2 text-xs text-gray-400 font-mono">inventory.app</span>
              </div>
              <div className="p-6 sm:p-8">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  {[
                    { label: "Total Products", value: "1,234", color: "bg-brand-50 text-brand-600" },
                    { label: "Low Stock", value: "12", color: "bg-warning-100 text-warning-600" },
                    { label: "Out of Stock", value: "3", color: "bg-danger-100 text-danger-600" },
                    { label: "Suppliers", value: "48", color: "bg-accent-50 text-accent-600" },
                  ].map((stat) => (
                    <div key={stat.label} className={`rounded-xl p-4 ${stat.color}`}>
                      <p className="text-2xl font-bold">{stat.value}</p>
                      <p className="text-sm mt-0.5 opacity-80">{stat.label}</p>
                    </div>
                  ))}
                </div>
                <div className="h-48 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
                  <p className="text-sm text-gray-400">Inventory overview chart</p>
                </div>
              </div>
            </div>
            {/* Glow effect behind preview */}
            <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-3/4 h-20 bg-gradient-to-r from-brand-200/30 via-accent-200/30 to-brand-200/30 blur-2xl rounded-full" />
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
