import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, StickyNote, ArrowRight, Trash2 } from 'lucide-react';
import { useFavorites } from '../contexts/FavoritesContext';
import { CURRICULUM } from '../content/curriculum';
import { Badge, Button } from '../components/ui';
import { cn } from '../lib/cn';

const titleFor = (slug: string) =>
  CURRICULUM.find((m) => m.slug === slug)?.title ?? slug;

/** Favorites + per-lesson notes. Notes are editable inline and persist locally. */
export default function Notes() {
  const { favorites, isFavorite, toggleFavorite, notes, setNote } = useFavorites();
  const [tab, setTab] = useState<'favorites' | 'notes'>('favorites');

  const notedSlugs = useMemo(
    () => Object.values(notes).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((n) => n.slug),
    [notes],
  );

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <p className="font-mono text-sm text-accent">-- your workspace</p>
        <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Notes &amp; Favorites</h1>
        <p className="max-w-2xl text-muted">
          Lessons you've starred and any notes you've written. Everything here is
          saved in your browser.
        </p>
        <div className="query-rule w-24 rounded-full" />
      </header>

      <div className="flex gap-1 rounded-xl border border-border bg-surface p-1 sm:w-fit">
        {(['favorites', 'notes'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              'flex-1 rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors sm:flex-none',
              tab === t ? 'bg-accent text-[rgb(var(--accent-contrast))]' : 'text-muted hover:text-content',
            )}
          >
            {t === 'favorites' ? `Favorites (${favorites.length})` : `Notes (${notedSlugs.length})`}
          </button>
        ))}
      </div>

      {tab === 'favorites' ? (
        favorites.length === 0 ? (
          <EmptyState icon={<Star size={28} />} text="No favorites yet. Star a lesson to pin it here." />
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {favorites.map((slug) => (
              <div key={slug} className="flex items-center justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
                <div className="min-w-0">
                  <div className="truncate font-medium">{titleFor(slug)}</div>
                  {notes[slug] && <Badge tone="neutral" className="mt-1">has note</Badge>}
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    onClick={() => toggleFavorite(slug)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-warning hover:bg-surface-2"
                    title="Remove favorite"
                  >
                    <Star size={16} className="fill-current" />
                  </button>
                  <Link to={`/learn/${slug}`} className="flex items-center gap-1 text-sm text-accent hover:underline">
                    Open <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )
      ) : notedSlugs.length === 0 ? (
        <EmptyState icon={<StickyNote size={28} />} text="No notes yet. Add a note from any lesson's page." />
      ) : (
        <div className="space-y-4">
          {notedSlugs.map((slug) => (
            <NoteEditor key={slug} slug={slug} title={titleFor(slug)} value={notes[slug].text} onChange={(t) => setNote(slug, t)} isFav={isFavorite(slug)} />
          ))}
        </div>
      )}
    </div>
  );
}

function NoteEditor({ slug, title, value, onChange, isFav }: {
  slug: string; title: string; value: string; onChange: (t: string) => void; isFav: boolean;
}) {
  const [draft, setDraft] = useState(value);
  const dirty = draft !== value;
  return (
    <div className="space-y-2 rounded-2xl border border-border bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isFav && <Star size={14} className="fill-current text-warning" />}
          <h3 className="font-semibold">{title}</h3>
        </div>
        <Link to={`/learn/${slug}`} className="flex items-center gap-1 text-xs text-accent hover:underline">
          Open lesson <ArrowRight size={12} />
        </Link>
      </div>
      <textarea
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={3}
        className="w-full resize-y rounded-xl border border-border bg-canvas px-3 py-2 text-sm text-content outline-none focus:border-accent/50"
        placeholder="Write a note…"
      />
      <div className="flex items-center justify-between">
        <button
          onClick={() => { setDraft(''); onChange(''); }}
          className="flex items-center gap-1 text-xs text-faint hover:text-danger"
        >
          <Trash2 size={13} /> Delete note
        </button>
        <Button size="sm" variant={dirty ? 'primary' : 'ghost'} disabled={!dirty} onClick={() => onChange(draft)}>
          {dirty ? 'Save' : 'Saved'}
        </Button>
      </div>
    </div>
  );
}

function EmptyState({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="rounded-2xl border border-border bg-surface p-12 text-center">
      <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-surface-2 text-faint">{icon}</div>
      <p className="text-muted">{text}</p>
    </div>
  );
}
