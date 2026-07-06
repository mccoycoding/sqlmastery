import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import { AppShell } from '../components/layout/AppShell';

/**
 * Route table. Pages are lazy-loaded so the initial bundle stays small — the
 * heavy Monaco editor + sql.js WASM only load on routes that need them.
 */
const Dashboard = lazy(() => import('./Dashboard'));
const Curriculum = lazy(() => import('./Curriculum'));
const Lesson = lazy(() => import('./Lesson'));
const Project = lazy(() => import('./Project'));
const Playground = lazy(() => import('./Playground'));
const Glossary = lazy(() => import('./Glossary'));
const Reference = lazy(() => import('./Reference'));
const Achievements = lazy(() => import('./Achievements'));
const Notes = lazy(() => import('./Notes'));
const Settings = lazy(() => import('./Settings'));
const NotFound = lazy(() => import('./NotFound'));
const Gallery = lazy(() => import('./Gallery'));

function Fallback() {
  return (
    <div className="flex items-center gap-2 py-24 font-mono text-sm text-muted">
      <span>running query</span>
      <span className="inline-block h-4 w-2 animate-caret bg-accent" />
    </div>
  );
}

const wrap = (el: React.ReactNode) => <Suspense fallback={<Fallback />}>{el}</Suspense>;

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: wrap(<Dashboard />) },
      { path: 'learn', element: wrap(<Curriculum />) },
      { path: 'learn/:slug', element: wrap(<Lesson />) },
      { path: 'projects/:slug', element: wrap(<Project />) },
      { path: 'playground', element: wrap(<Playground />) },
      { path: 'glossary', element: wrap(<Glossary />) },
      { path: 'reference', element: wrap(<Reference />) },
      { path: 'achievements', element: wrap(<Achievements />) },
      { path: 'notes', element: wrap(<Notes />) },
      { path: 'settings', element: wrap(<Settings />) },
      { path: 'gallery', element: wrap(<Gallery />) },
      { path: '*', element: wrap(<NotFound />) },
    ],
  },
]);
