import { text } from './assembly.messages';
import {
  ASSEMBLY_THRESHOLDS,
  AssemblyCompat,
  AssemblyEquipment,
  AssemblyPlant,
  AssemblySpecies,
  buildReview,
  resolveVolume,
  suggestPlants,
  usableVolumeFromDimensions,
} from './assembly.rule';

const sp = (over: Partial<AssemblySpecies> & Pick<AssemblySpecies, 'slug' | 'commonName'>): AssemblySpecies => ({
  scientificName: over.slug,
  waterType: 'FRESH',
  adultSizeCm: 4,
  minVolumeL: 60,
  minTankLengthCm: 60,
  minGroupSize: 6,
  tempMinC: 22,
  tempMaxC: 26,
  phMin: 6,
  phMax: 7,
  ghMin: 2,
  ghMax: 10,
  layers: ['MIDDLE'],
  difficulty: 'BEGINNER',
  diet: 'OMNIVORE',
  temperament: 'PEACEFUL',
  needsPlants: false,
  eatsPlants: false,
  jumps: false,
  biomes: [{ slug: 'amazonia', name: 'Amazônia' }],
  ...over,
});

const neon = sp({ slug: 'neon', commonName: 'Tetra-neon', tempMinC: 20, tempMaxC: 26, phMin: 5.5, phMax: 7, needsPlants: true });
const cory = sp({ slug: 'cory', commonName: 'Coridora', adultSizeCm: 7, layers: ['BOTTOM'], tempMinC: 22, tempMaxC: 26, phMin: 6, phMax: 7.5 });
const angel = sp({ slug: 'angel', commonName: 'Acará-bandeira', adultSizeCm: 15, minVolumeL: 200, minTankLengthCm: 80, minGroupSize: 1, tempMinC: 24, tempMaxC: 30, difficulty: 'INTERMEDIATE' });
const danio = sp({ slug: 'danio', commonName: 'Danio', jumps: true, tempMinC: 20, tempMaxC: 26, biomes: [] });
const coldFish = sp({ slug: 'cold', commonName: 'Peixe frio', tempMinC: 10, tempMaxC: 18 });

const heater: AssemblyEquipment = {
  type: 'HEATER', slug: 'aquecedor', name: 'Aquecedor', description: '', sizingNote: null, guideSlug: 'aquarium-heater-guide',
  recommended: { volumeL: 100, min: 50, max: 100, unit: 'W' },
};

const review = (over: { species: { slug: string; count: number; sex?: 'male' | 'female' }[]; volumeL?: number; lengthCm?: number; widthCm?: number; heightCm?: number; planted?: boolean; biomeSlug?: string }, list: AssemblySpecies[], extra: { compat?: AssemblyCompat | null; equipment?: AssemblyEquipment[]; plants?: AssemblyPlant[]; locale?: string; biome?: { slug: string; name: string } | null } = {}) =>
  buildReview({ locale: extra.locale ?? 'pt-BR', input: over, species: list, compat: extra.compat ?? null, equipment: extra.equipment ?? [], plants: extra.plants, biome: extra.biome ?? null });

const codes = (r: ReturnType<typeof review>) => r.alerts.map((a) => a.code);

const plant = (over: Partial<AssemblyPlant> & Pick<AssemblyPlant, 'slug' | 'commonName'>): AssemblyPlant => ({
  scientificName: over.slug,
  growthForm: 'STEM',
  placement: 'MIDGROUND',
  maxHeightCm: 30,
  tempMinC: 22,
  tempMaxC: 28,
  phMin: 6,
  phMax: 7.5,
  light: 'LOW',
  co2: 'NOT_NEEDED',
  difficulty: 'BEGINNER',
  rootFeeder: false,
  imageUrl: null,
  ...over,
});

const anubias = plant({ slug: 'anubias', commonName: 'Anúbias-nana', growthForm: 'EPIPHYTE', placement: 'FOREGROUND', maxHeightCm: 12 });
const javaFern = plant({ slug: 'java-fern', commonName: 'Samambaia-java', growthForm: 'EPIPHYTE', placement: 'MIDGROUND' });
const sword = plant({ slug: 'sword', commonName: 'Espada-amazônica', growthForm: 'ROSETTE', placement: 'BACKGROUND', maxHeightCm: 50, light: 'MEDIUM', rootFeeder: true });
const vallis = plant({ slug: 'vallis', commonName: 'Valisnéria', growthForm: 'ROSETTE', placement: 'BACKGROUND', maxHeightCm: 50, light: 'MEDIUM', phMin: 6.5, phMax: 8, rootFeeder: true });
const hornwort = plant({ slug: 'hornwort', commonName: 'Ceratófilo', placement: 'BACKGROUND', maxHeightCm: 60 });
const frogbit = plant({ slug: 'frogbit', commonName: 'Frogbit', growthForm: 'FLOATING', placement: 'SURFACE', maxHeightCm: 3 });
const salvinia = plant({ slug: 'salvinia', commonName: 'Salvínia', growthForm: 'FLOATING', placement: 'SURFACE', maxHeightCm: 3 });
const rotala = plant({ slug: 'rotala', commonName: 'Rotala', placement: 'BACKGROUND', co2: 'RECOMMENDED', difficulty: 'INTERMEDIATE' });
const carpet = plant({ slug: 'carpet', commonName: 'Tapete', growthForm: 'CARPET', placement: 'FOREGROUND', maxHeightCm: 3, light: 'HIGH', difficulty: 'INTERMEDIATE' });
const warm = plant({ slug: 'warm', commonName: 'Planta quente', tempMinC: 28, tempMaxC: 32, placement: 'MIDGROUND' });
const allPlants = [anubias, javaFern, sword, vallis, hornwort, frogbit, salvinia, rotala, carpet, warm];
const water = { temperatureC: { min: 22, max: 26 }, ph: { min: 6, max: 7 } };

describe('suggestPlants', () => {
  it('keeps only low-tech plants (no CO2, up to medium light) that accept the common water', () => {
    const slugs = suggestPlants(allPlants, { ...water, eatsPlants: false }).map((p) => p.slug);
    expect(slugs).not.toContain('rotala');
    expect(slugs).not.toContain('carpet');
    expect(slugs).not.toContain('warm');
    expect(slugs).toEqual(expect.arrayContaining(['anubias', 'java-fern', 'frogbit']));
  });

  it('takes at most two per position (one on the surface), from the back to the front', () => {
    const picked = suggestPlants(allPlants, { ...water, eatsPlants: false });
    expect(picked.map((p) => p.placement)).toEqual(['BACKGROUND', 'BACKGROUND', 'MIDGROUND', 'FOREGROUND', 'SURFACE']);
    expect(picked.filter((p) => p.placement === 'SURFACE')).toHaveLength(1);
  });

  it('leaves out plants taller than the tank by more than a quarter', () => {
    const slugs = suggestPlants(allPlants, { ...water, heightCm: 35, eatsPlants: false }).map((p) => p.slug);
    expect(slugs).not.toContain('sword');
    expect(slugs).not.toContain('hornwort');
    expect(slugs).toContain('anubias');
  });

  it('suggests only plants attached to rocks and wood when a fish eats plants', () => {
    const picked = suggestPlants(allPlants, { ...water, eatsPlants: true });
    expect(picked.map((p) => p.slug).sort()).toEqual(['anubias', 'java-fern']);
  });

  it('suggests nothing without a common water range', () => {
    expect(suggestPlants(allPlants, { temperatureC: null, ph: water.ph, eatsPlants: false })).toEqual([]);
  });
});

describe('usableVolumeFromDimensions / resolveVolume', () => {
  it('uses 90% of the gross volume of the dimensions', () => {
    expect(usableVolumeFromDimensions(100, 40, 50)).toBe(180);
  });

  it('prefers the informed volume, then the dimensions, then the suggested minimum', () => {
    const species = [neon, cory];
    expect(resolveVolume({ species: [{ slug: 'neon', count: 10 }], volumeL: 120 }, species)).toBe(120);
    expect(resolveVolume({ species: [{ slug: 'neon', count: 10 }], lengthCm: 100, widthCm: 40, heightCm: 50 }, species)).toBe(180);
    expect(resolveVolume({ species: [{ slug: 'neon', count: 10 }] }, [neon])).toBe(60);
  });
});

describe('buildReview', () => {
  it('approves a calm, well-sized community tank', () => {
    const r = review({ species: [{ slug: 'neon', count: 10 }, { slug: 'cory', count: 6 }], volumeL: 120, planted: true }, [neon, cory]);
    expect(r.status).toBe('OK');
    expect(r.alerts).toEqual([]);
    expect(r.stocking).toEqual({ totalFish: 16, totalAdultCm: 82, cmPerLiter: 0.7, level: 'OK' });
    expect(r.parameters).toMatchObject({ ok: true, temperatureC: { min: 22, max: 26 }, ph: { min: 6, max: 7 }, suggestedTemperatureC: 24 });
    expect(r.tank.weightKg).toEqual({ min: 156, max: 180 });
  });

  it('flags a tank smaller than the most demanding species, naming it', () => {
    const r = review({ species: [{ slug: 'angel', count: 2 }], volumeL: 100 }, [angel]);
    expect(r.status).toBe('PROBLEM');
    expect(codes(r)).toContain('VOLUME_SMALL');
    expect(r.alerts.find((a) => a.code === 'VOLUME_SMALL')!.message).toContain('Acará-bandeira');
    expect(r.alerts[0].level).toBe('PROBLEM');
  });

  it('flags a tank shorter than the minimum length', () => {
    const r = review({ species: [{ slug: 'angel', count: 1 }], volumeL: 250, lengthCm: 60 }, [angel]);
    expect(codes(r)).toContain('LENGTH_SHORT');
  });

  it('asks for a bigger group, and for plants when the species needs them', () => {
    const r = review({ species: [{ slug: 'neon', count: 3 }], volumeL: 100, planted: false }, [neon]);
    expect(codes(r)).toEqual(expect.arrayContaining(['GROUP_SMALL', 'NEEDS_PLANTS']));
    expect(r.status).toBe('ATTENTION');
  });

  it('warns about overstocking above 0.7 cm per litre (the classic inch-per-gallon rule) and treats 1 as a problem', () => {
    const ok = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 60 }, [neon]); // 40 cm / 60 L = 0.7
    expect(ok.stocking.level).toBe('OK');
    const attention = review({ species: [{ slug: 'neon', count: 14 }], volumeL: 60 }, [neon]); // 56 cm / 60 L = 0.93
    expect(attention.stocking.level).toBe('ATTENTION');
    expect(codes(attention)).toContain('OVERSTOCKED');
    const high = review({ species: [{ slug: 'neon', count: 20 }], volumeL: 60 }, [neon]); // 80 cm / 60 L = 1.33
    expect(high.stocking.level).toBe('HIGH');
    expect(codes(high)).toContain('OVERSTOCKED_HIGH');
    expect(ASSEMBLY_THRESHOLDS.cmPerLiterAttention).toBe(0.7);
    expect(ASSEMBLY_THRESHOLDS.cmPerLiterHigh).toBe(1);
  });

  it('reports no common parameters when the ranges do not overlap', () => {
    const r = review({ species: [{ slug: 'neon', count: 6 }, { slug: 'cold', count: 6 }], volumeL: 100 }, [neon, coldFish]);
    expect(r.parameters.ok).toBe(false);
    expect(r.parameters.temperatureC).toBeNull();
    expect(codes(r)).toContain('PARAMS_NO_COMMON');
  });

  it('turns compatibility reasons into alerts (incompatible = problem, attention = attention)', () => {
    const compat: AssemblyCompat = {
      level: 'INCOMPATIBLE',
      pairs: [
        { a: 'angel', b: 'neon', level: 'ATTENTION', reasons: [{ level: 'ATTENTION', code: 'SIZE_DIFFERENCE', message: 'Acará pode comer o neon.' }] },
        { a: 'danio', b: 'angel', level: 'INCOMPATIBLE', reasons: [{ level: 'INCOMPATIBLE', code: 'FIN_NIPPING', message: 'Belisca nadadeiras.' }, { level: 'COMPATIBLE', code: 'MANUAL_COMPATIBLE', message: 'ok' }] },
      ],
    };
    const r = review({ species: [{ slug: 'angel', count: 1 }, { slug: 'neon', count: 6 }], volumeL: 300 }, [angel, neon], { compat });
    const byCode = Object.fromEntries(r.alerts.map((a) => [a.code, a]));
    expect(byCode['COMPAT_SIZE_DIFFERENCE']).toMatchObject({ level: 'ATTENTION', message: 'Acará pode comer o neon.' });
    expect(byCode['COMPAT_FIN_NIPPING'].level).toBe('PROBLEM');
    expect(byCode['COMPAT_MANUAL_COMPATIBLE']).toBeUndefined();
    expect(r.status).toBe('PROBLEM');
    expect(r.compatibilityLevel).toBe('INCOMPATIBLE');
  });

  it('adds informational notes: jumpers, advanced fish, species outside the chosen biome and an assumed volume', () => {
    const adv = sp({ slug: 'ram', commonName: 'Ramirezi', difficulty: 'ADVANCED', minGroupSize: 2 });
    const r = review({ species: [{ slug: 'danio', count: 6 }, { slug: 'ram', count: 2 }] }, [danio, adv], { biome: { slug: 'amazonia', name: 'Amazônia' } });
    expect(codes(r)).toEqual(expect.arrayContaining(['JUMPS', 'ADVANCED', 'BIOME_MISMATCH', 'VOLUME_ASSUMED']));
    expect(r.tank.volumeAssumed).toBe(true);
    expect(r.alerts.every((a) => a.level === 'INFO')).toBe(true);
    expect(r.shoppingList.find((s) => s.key === 'lid')!.detail).toContain('Danio');
  });

  it('rejects non-freshwater species as a problem (the tool covers freshwater only)', () => {
    const salt = sp({ slug: 'clown', commonName: 'Palhaço', waterType: 'SALT' });
    expect(codes(review({ species: [{ slug: 'clown', count: 2 }], volumeL: 200 }, [salt]))).toContain('WATER_TYPE');
  });

  it('warns that fish which eat plants do not fit a planted tank', () => {
    const eater = sp({ slug: 'eater', commonName: 'Comedor', eatsPlants: true });
    expect(codes(review({ species: [{ slug: 'eater', count: 6 }], volumeL: 100, planted: true }, [eater]))).toContain('EATS_PLANTS');
    expect(codes(review({ species: [{ slug: 'eater', count: 6 }], volumeL: 100, planted: false }, [eater]))).not.toContain('EATS_PLANTS');
  });

  it('builds the shopping list: sized equipment, substrate from the dimensions, plants when planted', () => {
    const r = review(
      { species: [{ slug: 'neon', count: 10 }], lengthCm: 100, widthCm: 40, heightCm: 50, planted: true },
      [neon],
      { equipment: [heater] },
    );
    const keys = r.shoppingList.map((s) => s.key);
    expect(keys).toEqual(expect.arrayContaining(['tank', 'lid', 'aquecedor', 'substrate', 'plants', 'thermometer', 'conditioner', 'tests', 'siphon', 'net', 'food']));
    expect(r.shoppingList.find((s) => s.key === 'aquecedor')!.detail).toBe('50–100 W');
    expect(r.shoppingList.find((s) => s.key === 'substrate')!.detail).toContain('16 L');
    const decorative = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 100 }, [neon]);
    expect(decorative.shoppingList.map((s) => s.key)).not.toContain('plants');
  });

  it('puts the suggested plants in the review, in the shopping list and asks for root tabs when needed', () => {
    const r = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 120, planted: true }, [neon], { plants: allPlants });
    expect(r.plants.map((p) => p.slug)).toEqual(['hornwort', 'sword', 'java-fern', 'anubias', 'frogbit']);
    const shop = r.shoppingList.find((s) => s.key === 'plants')!;
    expect(shop.detail).toContain('Espada-amazônica');
    expect(shop.detail).toContain('catálogo de plantas');
    const tabs = r.shoppingList.find((s) => s.key === 'root-tabs')!;
    expect(tabs).toMatchObject({ optional: true });
    expect(tabs.detail).toContain('Espada-amazônica');
    expect(tabs.detail).not.toContain('Ceratófilo');
    expect(tabs.detail).not.toContain('Anúbias');
  });

  it('suggests no plants and no root tabs in a decorative tank', () => {
    const r = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 120, planted: false }, [neon], { plants: allPlants });
    expect(r.plants).toEqual([]);
    expect(r.shoppingList.map((s) => s.key)).not.toContain('root-tabs');
  });

  it('warns when no catalog plant fits, and explains the choice when a fish eats plants', () => {
    const none = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 120, planted: true }, [neon], { plants: [warm] });
    expect(codes(none)).toContain('PLANTS_NONE');
    expect(none.shoppingList.find((s) => s.key === 'plants')!.detail).toContain('baixa tecnologia');

    const eater = sp({ slug: 'eater', commonName: 'Comedor', eatsPlants: true });
    const r = review({ species: [{ slug: 'eater', count: 6 }], volumeL: 120, planted: true }, [eater], { plants: allPlants });
    expect(codes(r)).toEqual(expect.arrayContaining(['EATS_PLANTS', 'PLANTS_FOR_EATERS']));
    expect(r.plants.map((p) => p.slug).sort()).toEqual(['anubias', 'java-fern']);
  });

  it('says nothing about plants when the catalog has none yet', () => {
    const r = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 120, planted: true }, [neon]);
    expect(codes(r)).not.toContain('PLANTS_NONE');
    expect(r.plants).toEqual([]);
  });

  it('marks the pump as optional and does not repeat the substrate item', () => {
    const pump: AssemblyEquipment = { type: 'PUMP', slug: 'bomba', name: 'Bomba', description: '', sizingNote: 'Só se o filtro não bastar.', guideSlug: null, recommended: { volumeL: 100, min: 500, max: 1000, unit: 'L/h' } };
    const substrate: AssemblyEquipment = { type: 'SUBSTRATE', slug: 'substrato-e-hardscape', name: 'Substrato e hardscape', description: '', sizingNote: null, guideSlug: null, recommended: null };
    const r = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 100 }, [neon], { equipment: [heater, pump, substrate] });
    const bomba = r.shoppingList.find((s) => s.key === 'bomba')!;
    expect(bomba).toMatchObject({ optional: true, detail: 'Só se o filtro não bastar.' });
    expect(r.shoppingList.find((s) => s.key === 'aquecedor')!.optional).toBe(false);
    expect(r.shoppingList.map((s) => s.key)).not.toContain('substrato-e-hardscape');
    expect(r.shoppingList.filter((s) => s.key === 'substrate')).toHaveLength(1);
  });

  it('collapses several filter types into one item and leaves out CO2, fertilizer and hardscape', () => {
    const filter = (slug: string, name: string): AssemblyEquipment => ({ type: 'FILTER', slug, name, description: '', sizingNote: null, guideSlug: 'how-to-choose-aquarium-filter', recommended: { volumeL: 100, min: 500, max: 1000, unit: 'L/h' } });
    const other = (type: string, slug: string): AssemblyEquipment => ({ type, slug, name: slug, description: '', sizingNote: null, guideSlug: null, recommended: null });
    const equipment = [filter('filtro-esponja', 'Filtro de esponja'), filter('filtro-hang-on', 'Filtro hang-on'), heater, other('CO2', 'co2-liquido'), other('FERTILIZER', 'fertilizante-liquido'), other('HARDSCAPE', 'rochas')];
    const r = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 100 }, [neon], { equipment });
    const keys = r.shoppingList.map((s) => s.key);
    expect(keys.filter((k) => k === 'filter')).toHaveLength(1);
    expect(keys).not.toEqual(expect.arrayContaining(['filtro-esponja']));
    expect(keys).not.toEqual(expect.arrayContaining(['co2-liquido']));
    expect(keys).not.toEqual(expect.arrayContaining(['fertilizante-liquido']));
    expect(keys).not.toContain('rochas');
    expect(keys.filter((k) => k === 'hardscape')).toHaveLength(1);
    expect(r.shoppingList.find((s) => s.key === 'filter')).toMatchObject({
      label: 'Filtro',
      guideSlug: 'how-to-choose-aquarium-filter',
      detail: '500–1000 L/h. Opções para este volume: Filtro de esponja, Filtro hang-on. Escolha pelo guia de filtros.',
    });
  });

  it('keeps a single filter as its own item', () => {
    const only: AssemblyEquipment = { type: 'FILTER', slug: 'filtro-canister', name: 'Filtro externo', description: '', sizingNote: null, guideSlug: null, recommended: { volumeL: 100, min: 500, max: 1000, unit: 'L/h' } };
    const r = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 100 }, [neon], { equipment: [only] });
    expect(r.shoppingList.find((s) => s.key === 'filtro-canister')!.label).toBe('Filtro externo');
  });

  it('plans cycling and stocking in two groups, splitting each species in half', () => {
    const r = review({ species: [{ slug: 'neon', count: 9 }, { slug: 'angel', count: 1 }], volumeL: 300 }, [neon, angel]);
    expect(r.schedule.map((s) => s.key)).toEqual(['SETUP', 'CYCLING', 'FIRST_GROUP', 'SECOND_GROUP', 'ROUTINE']);
    expect(r.schedule[2].text).toContain('5 Tetra-neon, 1 Acará-bandeira');
    expect(r.schedule[3].text).toContain('4 Tetra-neon');
    const single = review({ species: [{ slug: 'angel', count: 1 }], volumeL: 300 }, [angel]);
    expect(single.schedule.map((s) => s.key)).not.toContain('SECOND_GROUP');
  });

  it('lists supporting articles with titles in the requested language', () => {
    const pt = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 100, planted: true }, [neon], { equipment: [heater] });
    expect(pt.articles.map((a) => a.slug)).toEqual(expect.arrayContaining(['aquarium-cycling-guide', 'aquarium-heater-guide', 'aquatic-plants-guide']));
    expect(pt.articles.find((a) => a.slug === 'aquarium-cycling-guide')!.title).toBe('Ciclagem do aquário');
    const en = review({ species: [{ slug: 'neon', count: 10 }], volumeL: 100 }, [neon], { locale: 'en' });
    expect(en.articles.find((a) => a.slug === 'aquarium-cycling-guide')!.title).toBe('Aquarium cycling');
    expect(en.schedule[0].title).toBe('Set-up and start of cycling');
  });
});

describe('text', () => {
  it('falls back to Portuguese and keeps unknown placeholders visible', () => {
    expect(text('fr', 'shop.net')).toBe('Rede');
    expect(text('en', 'alert.JUMPS')).toBe('{name} jumps: keep the tank covered.');
    expect(text('en', 'nao.existe')).toBe('nao.existe');
  });
});
