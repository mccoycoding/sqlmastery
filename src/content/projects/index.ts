import type { Project } from '../../types/project';
import { dataCleaningProject } from './data-cleaning';
import { edaProject } from './eda';

/** Registry of capstone projects, keyed by slug. */
export const PROJECTS: Record<string, Project> = {
  [dataCleaningProject.slug]: dataCleaningProject,
  [edaProject.slug]: edaProject,
};

export const getProject = (slug: string): Project | undefined => PROJECTS[slug];
