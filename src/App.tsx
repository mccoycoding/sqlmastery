import { RouterProvider } from 'react-router-dom';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProgressProvider } from './contexts/ProgressContext';
import { EngagementProvider } from './contexts/EngagementContext';
import { FavoritesProvider } from './contexts/FavoritesContext';
import { DatabaseProvider } from './contexts/DatabaseContext';
import { router } from './routes';

/**
 * Provider stack: Theme (visual) → Progress (data) → Engagement (streaks/badges,
 * derives from Progress) → Database (sql.js) → Router (pages).
 */
export default function App() {
  return (
    <ThemeProvider>
      <ProgressProvider>
        <EngagementProvider>
          <FavoritesProvider>
            <DatabaseProvider>
              <RouterProvider router={router} />
            </DatabaseProvider>
          </FavoritesProvider>
        </EngagementProvider>
      </ProgressProvider>
    </ThemeProvider>
  );
}
