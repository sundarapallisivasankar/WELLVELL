import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Services from '@/components/sections/Services';
import TechStack from '@/components/sections/TechStack';
import FeaturedProjects from '@/components/sections/FeaturedProjects';
import Process from '@/components/sections/Process';
import WhyChooseUs from '@/components/sections/WhyChooseUs';
import Testimonials from '@/components/sections/Testimonials';
import FAQ from '@/components/sections/FAQ';
import CTASection from '@/components/sections/CTASection';
import Seo from '@/components/seo/Seo';
import { useJsonLd } from '@/hooks/useJsonLd';

export default function Home() {
  useJsonLd({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Wellvell',
    url: 'https://wellvell.vercel.app',
    logo: 'https://wellvell.vercel.app/logo-mark.png',
    description: 'Wellvell designs and builds custom software, digital products, platforms, and connected business systems.',
  }, 'organization');
  return (
    <>
      <Seo
        title={null}
        description="Wellvell designs and builds custom web apps, e-commerce platforms, dashboards, and business systems for startups, small businesses, and student projects. Get a free quote."
        path="/"
        image="/images/wellvell-systems-hero.webp"
      />
      <Hero />
      <About />
      <Services />
      <TechStack />
      <FeaturedProjects />
      <Process />
      <WhyChooseUs />
      <Testimonials />
      <FAQ />
      <CTASection />
    </>
  );
}
