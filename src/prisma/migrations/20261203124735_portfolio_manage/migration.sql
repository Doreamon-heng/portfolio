-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProfileAvatar" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,

    CONSTRAINT "ProfileAvatar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "backgroundWebsite" (
    "id" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,

    CONSTRAINT "backgroundWebsite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Header" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "Subtitle" TEXT NOT NULL,

    CONSTRAINT "Header_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TechStack" (
    "id" TEXT NOT NULL,
    "techStackTitle" TEXT NOT NULL,
    "TechStackDescription" TEXT NOT NULL,
    "TypeOfTechStack" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,

    CONSTRAINT "TechStack_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Project" (
    "id" TEXT NOT NULL,
    "projectTitle" TEXT NOT NULL,
    "projectDescription" TEXT NOT NULL,
    "projectImageUrl" TEXT NOT NULL,
    "projectLink" TEXT NOT NULL,

    CONSTRAINT "Project_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Projects" (
    "id" TEXT NOT NULL,
    "projectTitle" TEXT NOT NULL,
    "projectDescription" TEXT NOT NULL,
    "projectImageUrl" TEXT NOT NULL,
    "projectLink" TEXT NOT NULL,
    "deployed" TEXT NOT NULL,

    CONSTRAINT "Projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PracticalExperience" (
    "id" TEXT NOT NULL,
    "practicalExperienceTitle" TEXT NOT NULL,
    "practicalExperienceDescription" TEXT NOT NULL,
    "practicalDeployed" TEXT NOT NULL,

    CONSTRAINT "PracticalExperience_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
