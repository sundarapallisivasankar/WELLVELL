import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Services from '@/components/sections/Services';
import TechStack from '@/components/sections/TechStack';
import FeaturedProjects from '@/components/sections/FeaturedProjects';
import Process from '@/components/sections/Process';
import WhyChooseUs from '@/components/sections/WhyChooseUs';
import Testimonials from '@/components/sections/Testimonials';
import Team from '@/components/sections/Team';
import FAQ from '@/components/sections/FAQ';
import CTASection from '@/components/sections/CTASection';
import Seo from '@/components/seo/Seo';
import { useFetchData } from '@/hooks/useFetchData';
import { getSiteSettings } from '@/services/contentService';

export default function Home() {
  const { data: settings } = useFetchData(getSiteSettings, { teamSectionEnabled: true });

  return (
    <>
      <Seo
        title={null}
        description="Wellvell designs and builds custom web apps, e-commerce platforms, dashboards, and business systems for startups, small businesses, and student projects. Get a free quote."
        path="/"
      />
      <Hero />
      <About />
      <Services />
      <TechStack />
      <FeaturedProjects />
      <Process />
      <WhyChooseUs />
      <Testimonials />
      {settings.teamSectionEnabled !== false && <Team />}
      <FAQ />
      <CTASection />
    </>
  );
}
