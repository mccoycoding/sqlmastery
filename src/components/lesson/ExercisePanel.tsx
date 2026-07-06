import type { Exercise } from '../../types/lesson';
import type { PlaygroundConfig } from '../../types/playground';
import { ExerciseCard } from './ExerciseCard';

/** Renders all exercises for a lesson, in authored (difficulty) order. */
export function ExercisePanel({
  exercises, schema, readOnly = false,
}: {
  exercises: Exercise[];
  schema: Pick<PlaygroundConfig, 'schemaId' | 'seedSql' | 'tables'>;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-6">
      <p className="text-sm text-muted">
        {readOnly
          ? "These exercises are MySQL-specific. Read each prompt, think through the SQL, then reveal the solution to check your approach."
          : "Six exercises, easy to hard. Try each in the editor before revealing hints or the solution — struggling a little is how it sticks."}
      </p>
      <div className="space-y-4">
        {exercises.map((ex, i) => (
          <ExerciseCard key={ex.id} exercise={ex} schema={schema} index={i} readOnly={readOnly} />
        ))}
      </div>
    </div>
  );
}
