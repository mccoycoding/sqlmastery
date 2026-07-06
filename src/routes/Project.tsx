import { useParams } from 'react-router-dom';
import { getProject } from '../content/projects';
import { ProjectRunner } from '../components/project/ProjectRunner';
import { PagePlaceholder } from './PagePlaceholder';

/** Resolves a capstone project by slug and runs it. */
export default function Project() {
  const { slug = '' } = useParams();
  const project = getProject(slug);
  if (!project) {
    return <PagePlaceholder title="Project not found" description="Unknown project." phase="404" />;
  }
  return <ProjectRunner project={project} />;
}
