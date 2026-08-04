import { MarketingNav } from "@/shared/ui/MarketingNav"
import { MarketingHero } from "@/shared/ui/MarketingHero"
import { MarketingFeatures } from "@/shared/ui/MarketingFeatures"
import { MarketingHowItWorks } from "@/shared/ui/MarketingHowItWorks"
import { MarketingBenefits } from "@/shared/ui/MarketingBenefits"
import { MarketingFAQ } from "@/shared/ui/MarketingFAQ"
import { MarketingCTA } from "@/shared/ui/MarketingCTA"
import { MarketingFooter } from "@/shared/ui/MarketingFooter"

export const metadata = { title: "Smart Inventory for Your Store", description: "Track inventory, suppliers, and stock movements in one place." };

export default function Home() {
  return (
    <>
      <MarketingNav />
      <main id="main-content">
        <MarketingHero />
        <MarketingFeatures />
        <MarketingHowItWorks />
        <MarketingBenefits />
        <MarketingFAQ />
        <MarketingCTA />
      </main>
      <MarketingFooter />
    </>
  )
}
