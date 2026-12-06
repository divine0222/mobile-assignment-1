export type Row = {
  id: string;
  title: string;
  subtitle: string;
  initials: string;
  badge: string;
  accent: string;
};

export const ITEM_COUNT = 1000;

const CATEGORIES = [
  'Design',
  'Engineering',
  'Marketing',
  'Support',
  'Research',
  'Sales',
  'Operations',
  'Finance',
];

const ACCENTS = [
  '#7c9cff',
  '#38bdf8',
  '#34d399',
  '#fbbf24',
  '#fb7185',
  '#c084fc',
  '#2dd4bf',
  '#fb923c',
];

// Generated once at module load and never mutated, so every row keeps a stable
// identity while scrolling (important: unstable keys/objects defeat FlatList padding).
export const ROWS: Row[] = Array.from({ length: ITEM_COUNT }, (_, i) => {
  const n = i + 1;
  const category = CATEGORIES[i % CATEGORIES.length];

  return {
    id: `row-${n}`,
    title: `${category} record ${String(n).padStart(4, '0')}`,
    subtitle: `Owner #${(i % 37) + 1} · updated ${(i % 59) + 1}m ago · ${(i * 7) % 100}% complete`,
    initials: category.slice(0, 2).toUpperCase(),
    badge: `#${n}`,
    accent: ACCENTS[i % ACCENTS.length],
  };
});
