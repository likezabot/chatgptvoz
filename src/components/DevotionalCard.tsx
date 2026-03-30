import type { Devotional } from '../types';

interface Props {
  devotional: Devotional;
  onFavorite: (id: string) => void;
}

export default function DevotionalCard({ devotional, onFavorite }: Props) {
  return (
    <article className="space-y-3 rounded-2xl border p-4 shadow-sm" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-wider" style={{ color: 'var(--secondary)' }}>{devotional.verseReference}</p>
          <h2 className="text-lg font-semibold">{devotional.title}</h2>
        </div>
        <button
          onClick={() => onFavorite(devotional.id)}
          className="rounded-full px-3 py-1 text-sm"
          style={{ background: devotional.isFavorite ? 'var(--accent)' : 'transparent', border: '1px solid var(--border)' }}
        >
          {devotional.isFavorite ? '★' : '☆'}
        </button>
      </div>
      <p className="text-sm leading-relaxed">{devotional.content}</p>
      <div className="rounded-xl p-3 text-sm" style={{ background: 'rgba(0,0,0,0.03)' }}>
        <strong>Pergunta:</strong> {devotional.reflectionQuestion}
      </div>
      <div className="rounded-xl p-3 text-sm" style={{ background: 'rgba(0,0,0,0.03)' }}>
        <strong>Oração:</strong> {devotional.prayer}
      </div>
    </article>
  );
}
