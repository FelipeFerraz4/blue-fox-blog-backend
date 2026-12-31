import { ServiceUnavailableException } from '@nestjs/common';
import { buildReview, AssemblySpecies } from '../assembly.rule';
import { esc, renderAssemblyPdf } from './assembly-pdf.template';
import { GotenbergClient } from './gotenberg.client';

const neon: AssemblySpecies = {
  slug: 'neon', scientificName: 'Paracheirodon innesi', commonName: 'Tetra-neon', waterType: 'FRESH', adultSizeCm: 4, minVolumeL: 60, minTankLengthCm: 60,
  minGroupSize: 6, tempMinC: 20, tempMaxC: 26, phMin: 5.5, phMax: 7, ghMin: 1, ghMax: 10, layers: ['MIDDLE'], difficulty: 'BEGINNER', diet: 'OMNIVORE',
  temperament: 'PEACEFUL', needsPlants: false, eatsPlants: false, jumps: false, biomes: [{ slug: 'amazonia', name: 'Amazônia' }],
};
const meta = { origin: 'https://bluefoxaquarismo.space', now: new Date('2026-11-30T12:00:00Z'), docId: 'BF-20261130-ABCD' };
const javaFern = { slug: 'microsorum-pteropus', scientificName: 'Microsorum pteropus', commonName: 'Samambaia-java', growthForm: 'EPIPHYTE', placement: 'MIDGROUND', maxHeightCm: 30, tempMinC: 20, tempMaxC: 28, phMin: 6, phMax: 7.5, light: 'LOW', co2: 'NOT_NEEDED', difficulty: 'BEGINNER', rootFeeder: false, imageUrl: null };
const make = (locale: string, over: Partial<AssemblySpecies> = {}) =>
  buildReview({
    locale,
    input: { species: [{ slug: 'neon', count: 10 }], volumeL: 100, planted: true },
    species: [{ ...neon, ...over }],
    plants: [javaFern],
    compat: null,
    equipment: [{ type: 'HEATER', slug: 'aquecedor', name: 'Aquecedor', description: '', sizingNote: null, guideSlug: 'aquarium-heater-guide', recommended: { volumeL: 100, min: 50, max: 100, unit: 'W' } }],
    biome: { slug: 'amazonia', name: 'Amazônia' },
  });

describe('renderAssemblyPdf', () => {
  it('builds a numbered technical datasheet with real text, tables with headers and no scripts', () => {
    const { html } = renderAssemblyPdf(make('pt-BR'), meta);
    expect(html).toContain('<h1>Ficha técnica de montagem</h1>');
    for (const n of ['1. Identificação do projeto', '2. População', '3. Parâmetros-alvo da água', '4. Dimensionamento do aquário', '5. Equipamentos', '6. Verificações e alertas', '7. Cronograma de ciclagem e povoamento', '8. Lista de compras', '9. Referências']) {
      expect(html).toContain(n);
    }
    expect(html).toContain('BF-20261130-ABCD');
    expect(html).toContain('30 de novembro de 2026');
    expect(html).toContain('<th scope="col">Espécie</th>');
    expect(html).toContain('Tetra-neon');
    expect(html).toContain('50 – 100 W');
    expect(html).toContain('FAIXA COMUM');
    expect(html).toContain('130 – 150 kg');
    expect(html).toContain('https://bluefoxaquarismo.space/articles/aquarium-cycling-guide');
    expect(html).not.toMatch(/<script|<img|<canvas/i);
  });

  it('lists the suggested plants in the population section, in the document language', () => {
    const pt = renderAssemblyPdf(make('pt-BR'), meta).html;
    expect(pt).toContain('Plantas sugeridas');
    expect(pt).toContain('Samambaia-java');
    expect(pt).toContain('<th scope="col">Posição</th>');
    const en = renderAssemblyPdf(make('en'), meta).html;
    expect(en).toContain('Suggested plants');
    expect(en).toContain('Midground');
    const decorative = buildReview({ locale: 'pt-BR', input: { species: [{ slug: 'neon', count: 10 }], volumeL: 100 }, species: [neon], compat: null, equipment: [], plants: [javaFern], biome: null });
    expect(renderAssemblyPdf(decorative, meta).html).not.toContain('Plantas sugeridas');
  });

  it('shows alert levels as text, not only colour', () => {
    const review = make('pt-BR');
    review.alerts.push({ level: 'PROBLEM', code: 'X', message: 'Algo grave.' }, { level: 'ATTENTION', code: 'Y', message: 'Algo a observar.' });
    const { html } = renderAssemblyPdf({ ...review, status: 'PROBLEM' }, meta);
    expect(html).toContain('[PROBLEMA]');
    expect(html).toContain('[ATENÇÃO]');
    expect(html).toContain('COM PROBLEMAS A CORRIGIR');
  });

  it('renders in English with English paths for the references', () => {
    const { html, footer } = renderAssemblyPdf(make('en'), meta);
    expect(html).toContain('<h1>Aquarium set-up datasheet</h1>');
    expect(html).toContain('1. Project identification');
    expect(html).toContain('https://bluefoxaquarismo.space/en/articles/aquarium-cycling-guide');
    expect(html).toContain('November 30, 2026');
    expect(footer).toContain('Page <span class="pageNumber">');
  });

  it('escapes every dynamic text, so catalogue data cannot inject markup into the browser that renders the PDF', () => {
    const { html } = renderAssemblyPdf(make('pt-BR', { commonName: '<img src=x onerror=alert(1)>', scientificName: '"><script>alert(2)</script>' }), meta);
    expect(html).not.toContain('<img src=x');
    expect(html).not.toContain('<script>alert(2)');
    expect(html).toContain('&lt;img src=x onerror=alert(1)&gt;');
    expect(esc(`a&b<"'>`)).toBe('a&amp;b&lt;&quot;&#39;&gt;');
  });

  it('has a footer with page numbers for Gotenberg', () => {
    const { footer } = renderAssemblyPdf(make('pt-BR'), meta);
    expect(footer).toContain('class="pageNumber"');
    expect(footer).toContain('class="totalPages"');
  });
});

describe('GotenbergClient', () => {
  const client = new GotenbergClient();
  const ok = (bytes = '%PDF-1.7') => ({ ok: true, status: 200, arrayBuffer: async () => new TextEncoder().encode(bytes).buffer }) as Response;

  beforeEach(() => {
    process.env.GOTENBERG_URL = 'http://gotenberg:3000/';
  });
  afterEach(() => delete process.env.GOTENBERG_URL);

  it('posts the HTML and the footer to the Chromium route and returns the PDF bytes', async () => {
    const fetchFn = jest.fn().mockResolvedValue(ok());
    const pdf = await client.htmlToPdf('<p>oi</p>', '<p>rodapé</p>', fetchFn as unknown as typeof fetch);
    expect(pdf.toString()).toBe('%PDF-1.7');
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe('http://gotenberg:3000/forms/chromium/convert/html');
    const form = init.body as FormData;
    expect((form.getAll('files') as File[]).map((f) => f.name)).toEqual(['index.html', 'footer.html']);
    expect(form.get('paperWidth')).toBe('8.27');
    expect(form.get('printBackground')).toBe('true');
  });

  it('turns any failure (HTTP error or network) into a 503', async () => {
    await expect(client.htmlToPdf('x', 'y', jest.fn().mockResolvedValue({ ok: false, status: 500 }) as unknown as typeof fetch)).rejects.toBeInstanceOf(ServiceUnavailableException);
    await expect(client.htmlToPdf('x', 'y', jest.fn().mockRejectedValue(new Error('ECONNREFUSED')) as unknown as typeof fetch)).rejects.toBeInstanceOf(ServiceUnavailableException);
  });
});
