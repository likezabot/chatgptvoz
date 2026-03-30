export type FilterTab = 'all' | 'favorites' | 'completed';

interface Props {
  active: FilterTab;
  onChange: (value: FilterTab) => void;
}

const filters: { key: FilterTab; label: string }[] = [
  { key: 'all', label: 'Todos' },
  { key: 'favorites', label: 'Favoritos' },
  { key: 'completed', label: 'Concluídos' },
];

export default function Filters({ active, onChange }: Props) {
  return (
    <div className="flex gap-2">
      {filters.map((filter) => (
        <button
          key={filter.key}
          className="rounded-full px-3 py-1 text-sm"
          onClick={() => onChange(filter.key)}
          style={{
            background: active === filter.key ? 'var(--primary)' : 'transparent',
            color: active === filter.key ? 'white' : 'var(--text)',
            border: '1px solid var(--border)',
          }}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}
