export interface Project {
  id: string;
  title: string;
  description: string;
  category: 'Fullstack' | 'Frontend' | 'Backend';
  tags: string[];
  image: string;
  demoUrl?: string;
  githubUrl?: string;
  featured: boolean;
  deploy: string | DeployTarget[];
}

export interface DeployTarget {
  platform: string;
  url?: string;
}


export interface SkillCategory {
  category: string;
  skills: { name: string; image: string }[];
}

export interface Experience {
  role: string;
  description: string[];
  technologies: string[];
}

export interface SiteSettings {
  displayName: string;
  profileImageUrl: string;
  profileAvatarUrl: string;
  backgroundUrl: string;
  headerTitle: string;
  headerSubtitle: string;
  resumeEnabled: boolean;
  hasCustomResume: boolean;
}
