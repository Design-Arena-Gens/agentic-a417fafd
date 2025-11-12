import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ShotConfigurator } from "@/components/ShotConfigurator";
import { ShotsShowcase } from "@/components/ShotsShowcase";
import { FeatureGrid } from "@/components/FeatureGrid";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <div className="relative overflow-hidden pb-24">
      <Header />
      <main className="relative mx-auto flex w-full max-w-6xl flex-col gap-16 px-6 pb-20 pt-24">
        <Hero />
        <ShotConfigurator />
        <ShotsShowcase />
        <FeatureGrid />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
