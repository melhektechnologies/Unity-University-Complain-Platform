import { HomeCta } from '@/components/portal/home-cta';
import { HomeFaq } from '@/components/portal/home-faq';
import { HomeHero } from '@/components/portal/home-hero';
import { HomeSteps } from '@/components/portal/home-steps';

export default function PortalLandingPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-16 sm:gap-24">
      <HomeHero />
      <HomeSteps />
      <HomeFaq />
      <HomeCta />
    </div>
  );
}
