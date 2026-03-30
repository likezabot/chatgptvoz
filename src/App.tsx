import { useEffect, useMemo, useState } from 'react';
import AudioPlayer from './components/AudioPlayer';
import CompleteButton from './components/CompleteButton';
import DevotionalCard from './components/DevotionalCard';
import Filters, { type FilterTab } from './components/Filters';
import Loading from './components/Loading';
import StreakProgress from './components/StreakProgress';
import { getChapterForDay } from './services/bible';
import { generateDevotional } from './services/gemini';
import {
  getUserProfile,
  onAuthStateChanged,
  onSnapshot,
  saveDevotional,
  signIn,
  toggleFavorite,
  updateSettings,
} from './services/storage';
import type { Devotional, UserProfile } from './types';

type AppTab = 'home' | 'history' | 'profile';

const timeoutMs = 15000;

function getTodayDayNumber() {
  const start = new Date('2026-01-01T00:00:00Z').getTime();
  const today = new Date();
  return Math.max(1, Math.floor((today.getTime() - start) / 86400000) + 1);
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const id = setTimeout(() => reject(new Error('Tempo esgotado ao gerar devocional.')), ms);
    promise
      .then((value) => {
        clearTimeout(id);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(id);
        reject(error);
      });
  });
}

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(getUserProfile());
  const [devotionals, setDevotionals] = useState<Devotional[]>([]);
  const [tab, setTab] = useState<AppTab>('home');
  const [filter, setFilter] = useState<FilterTab>('all');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(setUser);
    const unsubscribeSnapshot = onSnapshot(setDevotionals);

    if (!getUserProfile()) {
      signIn('leitor@exemplo.com', 'Leitor').catch(console.error);
    }

    return () => {
      unsubscribeAuth();
      unsubscribeSnapshot();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', !!user?.darkMode);
  }, [user?.darkMode]);

  const today = useMemo(() => {
    const date = new Date().toISOString().slice(0, 10);
    return devotionals.find((item) => item.date === date) ?? null;
  }, [devotionals]);

  const filteredDevotionals = useMemo(() => {
    return devotionals.filter((item) => {
      if (filter === 'favorites') return item.isFavorite;
      if (filter === 'completed') return item.completed;
      return true;
    });
  }, [devotionals, filter]);

  async function generateToday() {
    if (!user) return;
    setLoading(true);
    setError(null);

    try {
      const day = getTodayDayNumber();
      const chapterRef = getChapterForDay(day);
      const verseReference = `${chapterRef.book} ${chapterRef.chapter}`;
      const generated = await withTimeout(generateDevotional({
        verseReference,
        gender: user.gender,
      }), timeoutMs);

      const now = new Date().toISOString();
      const devotional: Devotional = {
        id: crypto.randomUUID(),
        uid: user.uid,
        day,
        date: new Date().toISOString().slice(0, 10),
        title: generated.title,
        content: generated.content,
        reflectionQuestion: generated.reflectionQuestion,
        prayer: generated.prayer,
        book: chapterRef.book,
        chapter: chapterRef.chapter,
        verseReference,
        isFavorite: false,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      saveDevotional(devotional);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro inesperado');
    } finally {
      setLoading(false);
    }
  }

  function markCompleted() {
    if (!user || !today) return;
    saveDevotional({ ...today, completed: true, updatedAt: new Date().toISOString() });
    updateSettings({ streak: user.streak + 1 });
  }

  function renderHome() {
    if (loading) return <Loading />;

    return (
      <div className="space-y-4">
        {error && (
          <div className="rounded-xl border p-3 text-sm" style={{ borderColor: '#cc6e6e' }}>
            <p>{error}</p>
            <button className="mt-2 rounded-lg px-3 py-1" style={{ border: '1px solid var(--border)' }} onClick={generateToday}>
              Tentar Novamente
            </button>
          </div>
        )}

        {!today ? (
          <button className="w-full rounded-xl px-4 py-3 font-medium" style={{ background: 'var(--primary)', color: 'white' }} onClick={generateToday}>
            Gerar devocional de hoje
          </button>
        ) : (
          <>
            <DevotionalCard devotional={today} onFavorite={toggleFavorite} />
            <AudioPlayer src={today.audioUrl} />
            <CompleteButton completed={today.completed} onComplete={markCompleted} />
          </>
        )}
      </div>
    );
  }

  function renderHistory() {
    return (
      <div className="space-y-3">
        <Filters active={filter} onChange={setFilter} />
        {filteredDevotionals.map((item) => (
          <DevotionalCard key={item.id} devotional={item} onFavorite={toggleFavorite} />
        ))}
        {filteredDevotionals.length === 0 && (
          <p className="text-sm" style={{ color: 'var(--muted)' }}>Nenhum devocional encontrado neste filtro.</p>
        )}
      </div>
    );
  }

  function renderProfile() {
    if (!user) return null;

    return (
      <div className="space-y-4">
        <div className="rounded-2xl border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface)' }}>
          <p className="text-sm" style={{ color: 'var(--muted)' }}>{user.email}</p>
          <h2 className="text-xl font-semibold">{user.name}</h2>
        </div>

        <StreakProgress streak={user.streak} />

        <button
          className="rounded-xl border px-4 py-2"
          style={{ borderColor: 'var(--border)' }}
          onClick={() => updateSettings({ darkMode: !user.darkMode })}
        >
          Alternar tema {user.darkMode ? '☀️' : '🌙'}
        </button>
      </div>
    );
  }

  return (
    <main className="mx-auto min-h-screen w-full max-w-md space-y-4 px-4 py-6">
      <header>
        <h1 className="text-2xl font-bold">Voz Devocional</h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>Seu momento diário com Deus.</p>
      </header>

      <nav className="grid grid-cols-3 gap-2">
        {[
          ['home', 'Home'],
          ['history', 'Histórico/Favoritos'],
          ['profile', 'Perfil'],
        ].map(([key, label]) => (
          <button
            key={key}
            className="rounded-lg px-2 py-2 text-xs"
            style={{
              background: tab === key ? 'var(--primary)' : 'var(--surface)',
              color: tab === key ? 'white' : 'var(--text)',
              border: '1px solid var(--border)',
            }}
            onClick={() => setTab(key as AppTab)}
          >
            {label}
          </button>
        ))}
      </nav>

      {tab === 'home' && renderHome()}
      {tab === 'history' && renderHistory()}
      {tab === 'profile' && renderProfile()}
    </main>
  );
}
