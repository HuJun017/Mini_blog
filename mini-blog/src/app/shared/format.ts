/** Colore evidenziatore per ogni categoria, come le materie sul quaderno. */
const CATEGORY_COLORS: Record<string, string> = {
  Tecnologia: '#ffe45c',
  Programmazione: '#a6ec96',
  Design: '#ffaed0',
  Qualità: '#ffc683',
  Tutorial: '#a8dcff',
  News: '#d3bdff',
  Altro: '#d9dde3',
};

export const CATEGORIES = Object.keys(CATEGORY_COLORS);

export function categoryColor(category: string): string {
  return CATEGORY_COLORS[category] ?? '#d9dde3';
}

/** "15 gen" */
export function dayMonth(date: Date | string): string {
  return new Date(date).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
}

export function year(date: Date | string): string {
  return new Date(date).getFullYear().toString();
}

/** "15 gennaio 2024", per l'attributo datetime leggibile */
export function longDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('it-IT', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function isoDate(date: Date | string): string {
  return new Date(date).toISOString().slice(0, 10);
}
