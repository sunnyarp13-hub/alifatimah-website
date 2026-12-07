import { Hero } from "@/components/Hero";
import { Marquee, Why, PackageDetail, ShowcaseSection, FaqSection, Closing } from "@/components/sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <Why />
      <PackageDetail />
      <ShowcaseSection />
      <FaqSection />
      <Closing />
    </>
  );
}
