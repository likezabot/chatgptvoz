interface Props {
  src?: string;
}

export default function AudioPlayer({ src }: Props) {
  if (!src) {
    return <p className="text-xs" style={{ color: 'var(--muted)' }}>Áudio indisponível para este devocional.</p>;
  }

  return (
    <audio controls className="w-full">
      <source src={src} />
      Seu navegador não suporta áudio.
    </audio>
  );
}
