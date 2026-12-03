import { Experience } from "@/types";

export const experienceData: Experience[] = [
  {
    role: "Full Stack",
  
    description: [
      "Architected and deployed scalable full-stack web applications using Next.js and Laravel APIs.",
      "Engineered secure authentication workflows featuring role-based access control and OTP integration.",
      "Optimized front-end rendering performance and database queries, cutting response time by 35%.",
    ],
    technologies: ["Next.js", "TypeScript", "Laravel", "Tailwind CSS", "MySQL"],
  },
  {
    role: "Backend & APIs",

    description:[
      "Designed and implemented RESTful APIs with Laravel, ensuring robust data validation and error handling.",
      "Integrated third-party services and APIs, including payment gateways and social media authentication.",
      "Developed automated testing suites to maintain high code quality and reliability.",
    ],
    technologies: ["Laravel", "PHP", "MySQL", "REST APIs", "Postman"],
  },
  {
    
    role: "Frontend",

    description: [
      "Built responsive, cross-platform mobile storefront applications using Flutter.",
      "Implemented fluid user interactions, smooth state management, and real-time backend synchronization.",
    ],
    technologies: ["React.js", "Tailwind CSS", "REST APIs", "Git"],
  },
  {
    role: "UI/UX Web Design",

    description: [
      "Crafted visually appealing and user-friendly web interfaces at the intersection of design and functionality.",
      "Conducted user research and usability testing to refine design elements and enhance user experience.",
    ],
    technologies: ["HTML5", "CSS3", "Bootstrap5", "JavaScript"],
  }
];