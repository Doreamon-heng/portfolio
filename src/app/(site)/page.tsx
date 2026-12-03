import { ContactSection } from "@/components/sections/ContactSection";
import { ExperienceSection } from "@/components/sections/ExperienceSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { TechStackSection } from "@/components/sections/TechStackSection";
import { fetchPortfolioContent } from "@/lib/public-content-client";

export default async function HomePage() {
  const { projects, skills, experience } = await fetchPortfolioContent();

  return (
    <main>
      <HeroSection />
      <TechStackSection skillsData={skills} />
      <ProjectsSection projects={projects} />
      <ExperienceSection experienceData={experience} />
      <ContactSection />
    </main>
  );
}
