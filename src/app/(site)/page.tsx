import { HeroSection } from '@/components/sections/HeroSection';
import { TechStackSection } from '@/components/sections/TechStackSection';
import { ProjectsSection } from '@/components/sections/ProjectsSection';
import { ExperienceSection } from '@/components/sections/ExperienceSection';
import { ContactSection } from '@/components/sections/ContactSection';
import { fetchPortfolioContent } from '@/lib/public-content-client';

export const dynamic = "force-dynamic";

export default async function Home() {
  const content = await fetchPortfolioContent();

  return (
    <main className="flex flex-col items-center justify-between">
      <HeroSection />
      <TechStackSection skillsData={content.skills} />
      <ProjectsSection projects={content.projects} />
      <ExperienceSection experienceData={content.experience} />
      <ContactSection />
    </main>
  );
}