import confetti from 'canvas-confetti';

interface Props {
  completed: boolean;
  onComplete: () => void;
}

export default function CompleteButton({ completed, onComplete }: Props) {
  const handleClick = () => {
    if (completed) return;
    confetti({ particleCount: 90, spread: 75, origin: { y: 0.7 } });
    onComplete();
  };

  return (
    <button
      className="w-full rounded-xl px-4 py-2 font-medium"
      onClick={handleClick}
      disabled={completed}
      style={{
        background: completed ? 'var(--secondary)' : 'var(--success)',
        color: 'white',
        opacity: completed ? 0.8 : 1,
      }}
    >
      {completed ? 'Concluído hoje ✅' : 'Marcar como concluído'}
    </button>
  );
}
