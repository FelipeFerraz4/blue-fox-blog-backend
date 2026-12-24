import { foldSearchText, matchesSearch } from './catalog.utils';

describe('catalog search text', () => {
  it('ignores accents, case and hyphens', () => {
    expect(foldSearchText('  Tetra-LIMÃO  ')).toBe('tetra limao');
    expect(foldSearchText('limpa  vidro')).toBe('limpa vidro');
  });

  it('matches popular names however they are typed', () => {
    const otocinclus = ['Otocinclus vittatus', 'Otocinclus', 'Limpa-vidro', 'Cascudinho'];
    expect(matchesSearch(otocinclus, 'limpa-vidro')).toBe(true);
    expect(matchesSearch(otocinclus, 'LIMPA VIDRO')).toBe(true);
    expect(matchesSearch(otocinclus, 'cascud')).toBe(true);
    expect(matchesSearch(['Rodóstomo (cabeça-de-fogo)'], 'rodostomo')).toBe(true);
  });

  it('does not match empty terms, missing values or other names', () => {
    expect(matchesSearch(['Betta'], ' - ')).toBe(false);
    expect(matchesSearch([null, undefined, ''], 'betta')).toBe(false);
    expect(matchesSearch(['Betta splendens'], 'neon')).toBe(false);
  });
});
