export default function Loading({ message = 'Gerando seu devocional...' }: { message?: string }) {
  return (
    <div className="rounded-2xl border p-4 text-center" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
      <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-solid border-[var(--secondary)] border-t-transparent" />
      <p className="text-sm" style={{ color: 'var(--muted)' }}>{message}</p>
    </div>
  );
}
