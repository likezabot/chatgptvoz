import type { Devotional, UserProfile } from '../types';

type AuthListener = (user: UserProfile | null) => void;
type SnapshotListener = (devotionals: Devotional[]) => void;

const STORAGE_KEYS = {
  user: 'devotional_user_profile',
  devotionals: 'devotional_list',
};

const authListeners = new Set<AuthListener>();
const snapshotListeners = new Set<SnapshotListener>();

function nowIso() {
  return new Date().toISOString();
}

function readUser(): UserProfile | null {
  const raw = localStorage.getItem(STORAGE_KEYS.user);
  return raw ? (JSON.parse(raw) as UserProfile) : null;
}

function writeUser(user: UserProfile | null) {
  if (!user) {
    localStorage.removeItem(STORAGE_KEYS.user);
    return;
  }
  localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
}

function readDevotionals(): Devotional[] {
  const raw = localStorage.getItem(STORAGE_KEYS.devotionals);
  return raw ? (JSON.parse(raw) as Devotional[]) : [];
}

function writeDevotionals(devotionals: Devotional[]) {
  localStorage.setItem(STORAGE_KEYS.devotionals, JSON.stringify(devotionals));
  emitSnapshot();
}

function emitAuth() {
  const user = readUser();
  authListeners.forEach((listener) => listener(user));
}

function emitSnapshot() {
  const devotionals = readDevotionals();
  snapshotListeners.forEach((listener) => listener(devotionals));
}

export async function signIn(email: string, name?: string): Promise<UserProfile> {
  const existing = readUser();

  if (existing && existing.email === email) {
    emitAuth();
    return existing;
  }

  const now = nowIso();
  const user: UserProfile = {
    uid: crypto.randomUUID(),
    email,
    name: name ?? email.split('@')[0],
    gender: 'nao_informado',
    preferredTranslation: 'NVI',
    darkMode: false,
    streak: 0,
    favoriteDevotionalIds: [],
    createdAt: now,
    updatedAt: now,
  };

  writeUser(user);
  emitAuth();
  return user;
}

export async function logout(): Promise<void> {
  writeUser(null);
  emitAuth();
}

export function onAuthStateChanged(callback: AuthListener): () => void {
  authListeners.add(callback);
  callback(readUser());
  return () => authListeners.delete(callback);
}

export function onSnapshot(callback: SnapshotListener): () => void {
  snapshotListeners.add(callback);
  callback(readDevotionals());
  return () => snapshotListeners.delete(callback);
}

export function getUserProfile(): UserProfile | null {
  return readUser();
}

export function updateSettings(settings: Partial<UserProfile>): UserProfile | null {
  const user = readUser();
  if (!user) return null;

  const updated: UserProfile = { ...user, ...settings, updatedAt: nowIso() };
  writeUser(updated);
  emitAuth();
  return updated;
}

export function saveDevotional(devotional: Devotional): Devotional {
  const devotionals = readDevotionals();
  const existingIndex = devotionals.findIndex((d) => d.id === devotional.id);

  if (existingIndex >= 0) {
    devotionals[existingIndex] = { ...devotional, updatedAt: nowIso() };
  } else {
    devotionals.unshift(devotional);
  }

  writeDevotionals(devotionals);
  return devotional;
}

export function toggleFavorite(devotionalId: string): Devotional[] {
  const user = readUser();
  const devotionals = readDevotionals().map((devotional) => {
    if (devotional.id !== devotionalId) return devotional;
    return { ...devotional, isFavorite: !devotional.isFavorite, updatedAt: nowIso() };
  });

  if (user) {
    const set = new Set(user.favoriteDevotionalIds);
    if (set.has(devotionalId)) {
      set.delete(devotionalId);
    } else {
      set.add(devotionalId);
    }
    writeUser({ ...user, favoriteDevotionalIds: Array.from(set), updatedAt: nowIso() });
    emitAuth();
  }

  writeDevotionals(devotionals);
  return devotionals;
}
