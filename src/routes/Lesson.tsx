import { useParams } from 'react-router-dom';
import { getModule } from '../content/curriculum';
import { getLesson } from '../content/lessons';
import { LessonViewer } from '../components/lesson';
import { PagePlaceholder } from './PagePlaceholder';

/**
 * Resolves the module + its authored lesson content from the slug. If the
 * module exists but its content isn't authored yet, shows a friendly
 * placeholder rather than a 404 (lessons are added incrementally).
 */
export default function Lesson() {
  const { slug = '' } = useParams();
  const meta = getModule(slug);
  if (!meta) {
    return <PagePlaceholder title="Lesson not found" description="Unknown module." phase="404" />;
  }
  const lesson = getLesson(slug);
  if (!lesson) {
    return (
      <PagePlaceholder
        title={meta.title}
        description={meta.blurb}
        phase={meta.engine === 'mysql-readonly' ? 'MySQL walkthrough' : 'Coming soon'}
      />
    );
  }
  return <LessonViewer lesson={lesson} meta={meta} />;
}
