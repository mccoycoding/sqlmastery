import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Terminal, Dumbbell, GraduationCap, ScrollText, CheckCircle2, Circle, ArrowRight, ArrowLeft, Star } from 'lucide-react';
import type { Lesson } from '../../types/lesson';
import type { ModuleMeta } from '../../types/curriculum';
import { CURRICULUM } from '../../content/curriculum';
import { useProgress } from '../../contexts/ProgressContext';
import { useEngagement } from '../../contexts/EngagementContext';
import { useFavorites } from '../../contexts/FavoritesContext';
import { cn } from '../../lib/cn';
import { Tabs, TabsList, TabsTrigger, TabsContent, Badge, Button } from '../ui';
import { SQLPlayground } from '../playground';
import { ContentRenderer } from './ContentRenderer';
import { ReadOnlyWalkthrough } from './ReadOnlyWalkthrough';
import { ExercisePanel } from './ExercisePanel';
import { QuizPanel } from './QuizPanel';
import { SummaryPanel } from './SummaryPanel';

const diffTone = { beginner: 'success', intermediate: 'warning', advanced: 'danger' } as const;

/**
 * The tabbed lesson shell all lessons render through. Given a Lesson data object
 * + its ModuleMeta, it renders header + Learn/Playground/Exercises/Quiz/Summary
 * tabs, and wires quiz scoring to mark the module complete.
 */
export function LessonViewer({ lesson, meta }: { lesson: Lesson; meta: ModuleMeta }) {
  const { isComplete, markComplete, markIncomplete } = useProgress();
  const { recordActivityToday } = useEngagement();
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorited = isFavorite(meta.slug);
  const [tab, setTab] = useState('learn');
  const done = isComplete(meta.slug);
  const isReadOnly = meta.engine === 'mysql-readonly';

  // Dataset slice shared by exercises + quiz (no starter/solution — those vary).
  const schema = {
    schemaId: lesson.playground.schemaId,
    seedSql: lesson.playground.seedSql,
    tables: lesson.playground.tables,
  };

  // Prev/next navigation within the curriculum order.
  const idx = CURRICULUM.findIndex((m) => m.slug === meta.slug);
  const prev = CURRICULUM[idx - 1];
  const next = CURRICULUM[idx + 1];
  const pathFor = (m: ModuleMeta) =>
    m.kind === 'project' ? `/projects/${m.slug}` : `/learn/${m.slug}`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-sm text-faint">Module {meta.order}</span>
          <Badge tone={diffTone[meta.difficulty]} className="capitalize">{meta.difficulty}</Badge>
          {meta.engine === 'mysql-readonly' && <Badge tone="neutral">MySQL walkthrough</Badge>}
        </div>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{meta.title}</h1>
          <div className="flex items-center gap-2">
            <button
              onClick={() => toggleFavorite(meta.slug)}
              className={cn(
                'grid h-9 w-9 place-items-center rounded-lg border transition-colors',
                favorited
                  ? 'border-warning/40 bg-warning/10 text-warning'
                  : 'border-border text-muted hover:bg-surface-2 hover:text-content',
              )}
              aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
              title={favorited ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star size={16} className={favorited ? 'fill-current' : ''} />
            </button>
            <Button
              variant={done ? 'secondary' : 'primary'}
              size="sm"
              onClick={() => {
                if (done) { markIncomplete(meta.slug); }
                else { markComplete(meta.slug); recordActivityToday(); }
              }}
            >
              {done ? <CheckCircle2 size={16} className="text-success" /> : <Circle size={16} />}
              {done ? 'Completed' : 'Mark complete'}
            </Button>
          </div>
        </div>
        <p className="max-w-2xl text-muted">{meta.blurb}</p>
        <div className="query-rule w-24 rounded-full" />
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="learn"><span className="flex items-center gap-1.5"><BookOpen size={15} /> Learn</span></TabsTrigger>
          <TabsTrigger value="playground"><span className="flex items-center gap-1.5"><Terminal size={15} /> {isReadOnly ? 'Walkthrough' : 'Playground'}</span></TabsTrigger>
          <TabsTrigger value="exercises"><span className="flex items-center gap-1.5"><Dumbbell size={15} /> Exercises</span></TabsTrigger>
          <TabsTrigger value="quiz"><span className="flex items-center gap-1.5"><GraduationCap size={15} /> Quiz</span></TabsTrigger>
          <TabsTrigger value="summary"><span className="flex items-center gap-1.5"><ScrollText size={15} /> Summary</span></TabsTrigger>
        </TabsList>

        <TabsContent value="learn" className="pt-6">
          <div className="max-w-3xl">
            <ContentRenderer blocks={lesson.content} />
          </div>
        </TabsContent>

        <TabsContent value="playground" className="pt-6">
          {isReadOnly && lesson.walkthrough ? (
            <ReadOnlyWalkthrough steps={lesson.walkthrough} />
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-muted">
                Experiment with the lesson's dataset. Use Reset to restore it, or
                Solution to see one worked answer.
              </p>
              <SQLPlayground config={lesson.playground} minEditorHeight={220} />
            </div>
          )}
        </TabsContent>

        <TabsContent value="exercises" className="pt-6">
          <ExercisePanel exercises={lesson.exercises} schema={schema} readOnly={isReadOnly} />
        </TabsContent>

        <TabsContent value="quiz" className="pt-6">
          <QuizPanel
            mcqs={lesson.quiz.mcqs}
            challenges={lesson.quiz.challenges}
            schema={schema}
            readOnly={isReadOnly}
            onScored={(fraction) => {
              // Passing the quiz (>=60%) marks the lesson complete with its score.
              if (fraction >= 0.6) { markComplete(meta.slug, fraction); recordActivityToday(); }
            }}
          />
        </TabsContent>

        <TabsContent value="summary" className="pt-6">
          <SummaryPanel summary={lesson.summary} />
        </TabsContent>
      </Tabs>

      {/* Prev / Next */}
      <div className="flex items-center justify-between border-t border-border pt-6">
        {prev ? (
          <Link to={pathFor(prev)}>
            <Button variant="ghost" size="sm"><ArrowLeft size={16} /> {prev.title}</Button>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={pathFor(next)}>
            <Button variant="secondary" size="sm">{next.title} <ArrowRight size={16} /></Button>
          </Link>
        ) : <span />}
      </div>
    </div>
  );
}
