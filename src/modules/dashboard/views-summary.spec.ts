import { ViewItem, summarizeViews } from './views-summary';

const item = (kind: ViewItem['kind'], slug: string, views: number): ViewItem => ({ kind, slug, title: slug, group: null, views });

describe('summarizeViews', () => {
  it('is all zeros when there are no public pages', () => {
    expect(summarizeViews([])).toMatchObject({ total: 0, pages: 0, average: 0, topAverage: 0 });
    expect(summarizeViews([]).byKind.map((k) => k.pages)).toEqual([0, 0, 0, 0, 0]);
  });

  it('sums the views and averages them per page, counting pages nobody opened', () => {
    const s = summarizeViews([item('article', 'a', 100), item('species', 'b', 50), item('biome', 'c', 0), item('equipment', 'd', 0), item('plant', 'e', 0)]);
    expect(s).toMatchObject({ total: 150, pages: 5, average: 30 });
  });

  it('averages only the 5 most viewed pages for the "best pages" number', () => {
    const views = [100, 90, 80, 70, 60, 10, 0];
    const s = summarizeViews(views.map((v, i) => item('article', `p${i}`, v)));
    expect(s.topAverageSize).toBe(5);
    expect(s.topAverage).toBe(80);
    expect(s.average).toBe(58.6);
  });

  it('uses fewer pages when there are less than 5', () => {
    expect(summarizeViews([item('species', 'a', 10), item('species', 'b', 20)]).topAverage).toBe(15);
  });

  it('breaks the numbers down by kind', () => {
    const s = summarizeViews([item('article', 'a', 10), item('article', 'b', 30), item('species', 'c', 5)]);
    expect(s.byKind.find((k) => k.kind === 'article')).toEqual({ kind: 'article', pages: 2, views: 40, average: 20 });
    expect(s.byKind.find((k) => k.kind === 'species')).toEqual({ kind: 'species', pages: 1, views: 5, average: 5 });
    expect(s.byKind.find((k) => k.kind === 'biome')).toEqual({ kind: 'biome', pages: 0, views: 0, average: 0 });
  });
});
