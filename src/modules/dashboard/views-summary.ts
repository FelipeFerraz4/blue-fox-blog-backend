/** Tipos de página pública que contam visualizações. */
export const VIEW_KINDS = ['article', 'species', 'biome', 'equipment', 'plant'] as const;
export type ViewKind = (typeof VIEW_KINDS)[number];

/** Uma página pública publicada e quantas vezes foi aberta. */
export interface ViewItem {
  kind: ViewKind;
  slug: string;
  title: string;
  /** Categoria (artigo) ou família (espécie); nulo nos demais. */
  group: string | null;
  views: number;
}

/** Quantas páginas entram na "média das melhores". */
export const TOP_AVERAGE_SIZE = 5;

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Totais de visualização das páginas públicas: soma, média por página, média das 5 mais vistas
 * e o mesmo por tipo. Páginas sem nenhuma visita entram na média (a média diz quanto cada página rende).
 */
export function summarizeViews(items: ViewItem[]) {
  const sum = (list: ViewItem[]) => list.reduce((n, i) => n + i.views, 0);
  const average = (list: ViewItem[]) => (list.length ? round1(sum(list) / list.length) : 0);
  const best = [...items].sort((a, b) => b.views - a.views).slice(0, TOP_AVERAGE_SIZE);
  return {
    total: sum(items),
    pages: items.length,
    average: average(items),
    topAverage: average(best),
    topAverageSize: TOP_AVERAGE_SIZE,
    byKind: VIEW_KINDS.map((kind) => {
      const list = items.filter((i) => i.kind === kind);
      return { kind, pages: list.length, views: sum(list), average: average(list) };
    }),
  };
}
