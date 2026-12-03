import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";
import { experienceData } from "../data/experience";
import { projectsData } from "../data/projects";
import { skillsData } from "../data/skills";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("DATABASE_URL must be set before seeding portfolio content.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString }),
});

function slug(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

async function seedPortfolioContent() {
  await prisma.projects.createMany({
    data: projectsData.map((project, index) => ({
      id: project.id,
      projectTitle: project.title,
      projectDescription: project.description,
      projectImageUrl: project.image,
      projectLink: project.demoUrl ?? "",
      deployed: typeof project.deploy === "string" ? project.deploy : JSON.stringify(project.deploy),
      category: project.category,
      tags: project.tags,
      githubUrl: project.githubUrl ?? null,
      featured: project.featured,
      sortOrder: index,
    })),
    skipDuplicates: true,
  });

  const skills = skillsData.flatMap((category, categoryIndex) =>
    category.skills.map((skill, skillIndex) => ({
      id: `seed-skill-${categoryIndex}-${skillIndex}-${slug(skill.name)}`,
      techStackTitle: skill.name,
      TechStackDescription: category.category,
      TypeOfTechStack: category.category,
      imageUrl: skill.image,
      sortOrder: categoryIndex * 100 + skillIndex,
    })),
  );
  await prisma.techStack.createMany({ data: skills, skipDuplicates: true });

  await prisma.practicalExperience.createMany({
    data: experienceData.map((experience, index) => ({
      id: `seed-experience-${index}-${slug(experience.role)}`,
      practicalExperienceTitle: experience.role,
      practicalExperienceDescription: JSON.stringify(experience.description),
      practicalDeployed: experience.technologies.join(", "),
      technologies: experience.technologies,
      sortOrder: index,
    })),
    skipDuplicates: true,
  });
}

seedPortfolioContent()
  .catch((error: unknown) => {
    console.error("Portfolio content seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
