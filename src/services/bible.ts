export const bibleCatalog = {
  genesis: { name: 'Gênesis', chapters: 50 },
  salmos: { name: 'Salmos', chapters: 150 },
  proverbios: { name: 'Provérbios', chapters: 31 },
  mateus: { name: 'Mateus', chapters: 28 },
  joao: { name: 'João', chapters: 21 },
  romanos: { name: 'Romanos', chapters: 16 },
  filipenses: { name: 'Filipenses', chapters: 4 },
  hebreus: { name: 'Hebreus', chapters: 13 },
};

const readingPlan = [
  { book: 'Gênesis', chapterStart: 1, chapterEnd: 10 },
  { book: 'Salmos', chapterStart: 1, chapterEnd: 30 },
  { book: 'Provérbios', chapterStart: 1, chapterEnd: 15 },
  { book: 'Mateus', chapterStart: 1, chapterEnd: 14 },
  { book: 'João', chapterStart: 1, chapterEnd: 10 },
  { book: 'Romanos', chapterStart: 1, chapterEnd: 8 },
  { book: 'Filipenses', chapterStart: 1, chapterEnd: 4 },
  { book: 'Hebreus', chapterStart: 1, chapterEnd: 13 },
] as const;

const planLength = readingPlan.reduce((acc, item) => acc + (item.chapterEnd - item.chapterStart + 1), 0);

export function getChapterForDay(day: number): { book: string; chapter: number } {
  const safeDay = Math.max(1, day);
  let dayIndex = ((safeDay - 1) % planLength) + 1;

  for (const block of readingPlan) {
    const count = block.chapterEnd - block.chapterStart + 1;
    if (dayIndex <= count) {
      return { book: block.book, chapter: block.chapterStart + dayIndex - 1 };
    }
    dayIndex -= count;
  }

  return { book: 'Salmos', chapter: 1 };
}
