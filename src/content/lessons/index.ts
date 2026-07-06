import type { Lesson } from '../../types/lesson';
import { setupLesson } from './01-setup';
import { selectLesson } from './02-select';
import { whereLesson } from './03-where';
import { groupByLesson } from './04-group-by';
import { havingLesson } from './05-having-vs-where';
import { limitAliasingLesson } from './06-limit-aliasing';
import { joinsLesson } from './07-joins';
import { unionsLesson } from './08-unions';
import { stringFunctionsLesson } from './09-string-functions';
import { caseLesson } from './10-case';
import { subqueriesLesson } from './11-subqueries';
import { windowFunctionsLesson } from './12-window-functions';
import { ctesLesson } from './13-ctes';
import { tempTablesLesson } from './14-temp-tables';
import { storedProceduresLesson } from './15-stored-procedures';
import { triggersEventsLesson } from './16-triggers-events';

/**
 * Registry of authored lessons, keyed by slug. Adding a lesson = importing it
 * and adding one entry. Unauthored modules fall through to a "coming soon" state.
 */
export const LESSONS: Record<string, Lesson> = {
  [setupLesson.slug]: setupLesson,
  [selectLesson.slug]: selectLesson,
  [whereLesson.slug]: whereLesson,
  [groupByLesson.slug]: groupByLesson,
  [havingLesson.slug]: havingLesson,
  [limitAliasingLesson.slug]: limitAliasingLesson,
  [joinsLesson.slug]: joinsLesson,
  [unionsLesson.slug]: unionsLesson,
  [stringFunctionsLesson.slug]: stringFunctionsLesson,
  [caseLesson.slug]: caseLesson,
  [subqueriesLesson.slug]: subqueriesLesson,
  [windowFunctionsLesson.slug]: windowFunctionsLesson,
  [ctesLesson.slug]: ctesLesson,
  [tempTablesLesson.slug]: tempTablesLesson,
  [storedProceduresLesson.slug]: storedProceduresLesson,
  [triggersEventsLesson.slug]: triggersEventsLesson,
};

export const getLesson = (slug: string): Lesson | undefined => LESSONS[slug];
