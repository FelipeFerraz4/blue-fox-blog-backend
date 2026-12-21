import { CATEGORY_LOCALES, POST_LOCALES } from '../../../prisma/seeds/translations.seed';

// Um texto maior que a coluna derruba o seed, e sem o seed a API não sobe em produção.
describe('seed translations', () => {
  it('fit the database columns', () => {
    const tooLong: string[] = [];
    for (const [locale, posts] of Object.entries(POST_LOCALES)) {
      for (const [id, t] of Object.entries(posts)) {
        if (t.title.length > 255) tooLong.push(`${locale} ${id} title`);
        if (t.description.length > 160) tooLong.push(`${locale} ${id} description`);
      }
    }
    for (const [locale, categories] of Object.entries(CATEGORY_LOCALES)) {
      for (const [id, t] of Object.entries(categories)) {
        if (t.name.length > 255) tooLong.push(`${locale} ${id} name`);
      }
    }
    expect(tooLong).toEqual([]);
  });
});
