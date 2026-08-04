"use client"

import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { Button } from "@/shared/ui/Button"
import { FadeIn } from "@/shared/ui/FadeIn"

export function MarketingCTA() {
  return (
    <section className="relative py-24 sm:py-32 overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-brand-800 to-accent-900" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-white/5 rounded-full blur-3xl" />

      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <FadeIn>
          <h2 className="text-3xl sm:text-4xl font-bold text-white tracking-tight">
            Ready to take control of your inventory?
          </h2>
          <p className="mt-4 text-lg text-brand-200 max-w-xl mx-auto">
            Join thousands of small businesses that have ditched spreadsheets for something better.
            Free to start. No credit card required.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button
                variant="primary"
                size="lg"
                className="!bg-white !text-brand-900 hover:!bg-brand-50 !ring-0"
                rightIcon={<ArrowRight className="h-4 w-4" />}
              >
                Get Started Free
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="ghost"
                size="lg"
                className="!text-white hover:!text-white hover:!bg-white/10"
              >
                Login
              </Button>
            </Link>
          </div>
        </FadeIn>
      </div>
    </section>
  )
}
