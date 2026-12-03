import { CommunityImpactSection } from "@/components/home/CommunityImpactSection";
import { FeatureSection } from "@/components/home/FeatureSection";
import { GallerySection } from "@/components/home/GallerySection";
import { HeroSection } from "@/components/home/HeroSection";
import { NewsletterSection } from "@/components/home/NewsletterSection";
import { RecentEventsSection } from "@/components/home/RecentEventsSection";

export default function HomePage() {
  return (
    <div>
      <HeroSection />
      <FeatureSection />
      <RecentEventsSection />
      <CommunityImpactSection />
      <GallerySection />
      <NewsletterSection />
    </div>
  );
}
