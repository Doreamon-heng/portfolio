'use client';

import React, { useState } from 'react';
import { SectionHeading } from '../ui/SectionHeading';
import { ProjectCard } from '../ui/ProjectCard';
import { NotFoundState } from '../ui/NotFoundState';
import { Project } from '@/types';

const categories = ['All', 'Fullstack', 'Frontend', 'Backend'];

export const ProjectsSection = ({ projects }: { projects: Project[] }) => {
  const [filter, setFilter] = useState('All');

  const filteredProjects = filter === 'All'
    ? projects
    : projects.filter((p) => p.category === filter);

  return (
    <section id="projects" className="py-20 w-full max-w-6xl mx-auto px-6 border-t border-slate-800/50">
      <SectionHeading
        title="Projects"
        subtitle="A selection of recent applications built across modern web and mobile ecosystems."
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-10">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg text-xs font-medium transition-colors ${
              filter === cat
                ? 'bg-cyan-500 text-slate-950 font-bold'
                : 'bg-slate-900 text-slate-400 border border-slate-800 hover:text-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredProjects.length === 0 ? (
        <NotFoundState
          message={
            projects.length === 0
              ? "No projects are available yet."
              : `No ${filter.toLowerCase()} projects were found.`
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProjects.map((project) => (
            <ProjectCard key={project.id} project={project} />
          ))}
        </div>
      )}
    </section>
  );
};