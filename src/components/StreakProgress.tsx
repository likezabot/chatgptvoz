export default function StreakProgress({ streak }: { streak: number }) {
  const progress = Math.min(100, (streak / 30) * 100);
  return (
    <section className="rounded-2xl border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      <div className="mb-2 flex items-center justify-between">
        <h3 className="font-medium">Sequência</h3>
        <span className="text-sm" style={{ color: 'var(--muted)' }}>{streak} dias</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full" style={{ background: 'var(--border)' }}>
        <div className="h-full rounded-full" style={{ width: `${progress}%`, background: 'var(--success)' }} />
      </div>
    </section>
  );
}
