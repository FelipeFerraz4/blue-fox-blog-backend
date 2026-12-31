import { hasArticleTitle, text } from './assembly.messages';

/**
 * Motor da ferramenta "Monte seu aquário": recebe as espécies escolhidas, o volume e as opções e devolve a
 * revisão do projeto (alertas, parâmetros em comum, volume sugerido, equipamentos, lista de compras e cronograma).
 * Função pura (sem banco): quem chama carrega espécies, compatibilidade e equipamentos. A compatibilidade entre
 * pares continua na regra única de `compatibility.rule.ts`; aqui entram as checagens do projeto como um todo.
 */

/** Limiares do motor (ajuste aqui, num lugar só). Valores de referência, a conferir pelo aquarista. */
export const ASSEMBLY_THRESHOLDS = {
  /**
   * Centímetros de peixe adulto por litro: acima do primeiro valor, atenção; acima do segundo, problema.
   * 0,7 equivale à regra clássica de 1 polegada por galão (≈ 0,67 cm/L); 1 cm/L já é mais permissivo que ela, e
   * guias de estoque sugerem 0,3 a 0,5 cm/L para peixes de comunidade e menos para peixes de corpo largo. É uma
   * referência grosseira (carga de dejetos depende da massa e da filtragem), por isso o motor só avisa.
   */
  cmPerLiterAttention: 0.7,
  cmPerLiterHigh: 1,
  /** Peso do aquário montado por litro (água, vidro, substrato e decoração), em kg. */
  weightKgPerLiter: [1.3, 1.5],
  /** Volume útil como fração do volume bruto das medidas (nível da água abaixo da borda). */
  usableVolumeFraction: 0.9,
  /** Camada de substrato usada na conta da lista de compras (cm) e densidade da areia (kg por litro). */
  substrateLayerCm: 4,
  sandKgPerLiter: 1.5,
} as const;

/** Tipos de equipamento que entram na lista de compras do "Monte seu aquário". */
const SHOPPING_TYPES = ['FILTER', 'HEATER', 'LIGHTING', 'TEST_KIT', 'PUMP', 'FURNITURE', 'OTHER'];

export type AlertLevel = 'PROBLEM' | 'ATTENTION' | 'INFO';
export type CompatLevel = 'COMPATIBLE' | 'ATTENTION' | 'INCOMPATIBLE';

export interface AssemblyAlert {
  level: AlertLevel;
  code: string;
  message: string;
}

/** Campos da espécie que o motor usa (subconjunto da visão de espécie da API). */
export interface AssemblySpecies {
  slug: string;
  scientificName: string;
  commonName: string;
  waterType: string;
  adultSizeCm: number;
  minVolumeL: number;
  minTankLengthCm: number;
  minGroupSize: number;
  tempMinC: number;
  tempMaxC: number;
  phMin: number;
  phMax: number;
  ghMin: number | null;
  ghMax: number | null;
  layers: string[];
  difficulty: string;
  diet: string;
  temperament: string;
  needsPlants: boolean;
  eatsPlants: boolean;
  jumps: boolean;
  biomes: { slug: string; name: string }[];
}

export interface AssemblyEquipment {
  type: string;
  slug: string;
  name: string;
  description: string;
  sizingNote: string | null;
  guideSlug: string | null;
  recommended: { volumeL: number; min: number; max: number; unit: string } | null;
}

/** Campos da planta que o motor usa (subconjunto da visão de planta da API). */
export interface AssemblyPlant {
  slug: string;
  scientificName: string;
  commonName: string;
  growthForm: string;
  placement: string;
  maxHeightCm: number;
  tempMinC: number;
  tempMaxC: number;
  phMin: number;
  phMax: number;
  light: string;
  co2: string;
  difficulty: string;
  rootFeeder: boolean;
  imageUrl: string | null;
}

/** Quantas plantas sugerir por posição no aquário (e o teto geral). */
export const PLANT_SUGGESTIONS = { perPlacement: 2, surface: 1 } as const;

const PLACEMENT_ORDER = ['BACKGROUND', 'MIDGROUND', 'FOREGROUND', 'SURFACE'];
const DIFFICULTY_ORDER: Record<string, number> = { BEGINNER: 0, INTERMEDIATE: 1, ADVANCED: 2 };

/**
 * Plantas para o aquário plantado de baixa tecnologia: sem CO₂ e com luz até média, que aceitam a faixa de
 * temperatura e de pH em comum dos peixes, que cabem na altura do aquário (com folga de 25% para a poda) e,
 * havendo peixe que come plantas, só as epífitas (presas a pedras e troncos), que quase ninguém ataca.
 * Entram as mais fáceis primeiro, no máximo duas por posição (uma na superfície), do fundo para a frente.
 */
export function suggestPlants(
  plants: AssemblyPlant[],
  opts: { temperatureC: { min: number; max: number } | null; ph: { min: number; max: number } | null; heightCm?: number | null; eatsPlants: boolean },
): AssemblyPlant[] {
  const { temperatureC, ph, heightCm, eatsPlants } = opts;
  if (!temperatureC || !ph) return [];
  const fit = plants
    .filter((p) => p.co2 === 'NOT_NEEDED' && p.light !== 'HIGH')
    .filter((p) => p.tempMinC <= temperatureC.max && p.tempMaxC >= temperatureC.min && p.phMin <= ph.max && p.phMax >= ph.min)
    .filter((p) => !heightCm || p.maxHeightCm <= heightCm * 1.25)
    .filter((p) => !eatsPlants || p.growthForm === 'EPIPHYTE')
    .sort((a, b) => (DIFFICULTY_ORDER[a.difficulty] ?? 3) - (DIFFICULTY_ORDER[b.difficulty] ?? 3) || a.slug.localeCompare(b.slug));
  return PLACEMENT_ORDER.flatMap((place) =>
    fit.filter((p) => p.placement === place).slice(0, place === 'SURFACE' ? PLANT_SUGGESTIONS.surface : PLANT_SUGGESTIONS.perPlacement),
  );
}

export interface AssemblyCompat {
  level: CompatLevel;
  pairs: { a: string; b: string; level: CompatLevel; reasons: { level: CompatLevel; code: string; message: string }[] }[];
}

export interface AssemblyInput {
  species: { slug: string; count: number; sex?: 'male' | 'female' }[];
  volumeL?: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  planted?: boolean;
  biomeSlug?: string;
}

export interface ReviewContext {
  locale: string;
  input: AssemblyInput;
  species: AssemblySpecies[];
  compat: AssemblyCompat | null;
  equipment: AssemblyEquipment[];
  /** Plantas publicadas candidatas (só usadas em projeto plantado). */
  plants?: AssemblyPlant[];
  biome: { slug: string; name: string } | null;
}

const round1 = (n: number) => Math.round(n * 10) / 10;
const ceilTo5 = (n: number) => Math.ceil(n / 5) * 5;

/** Volume útil em litros a partir das medidas (cm); 90% do bruto. */
export function usableVolumeFromDimensions(lengthCm: number, widthCm: number, heightCm: number): number {
  return Math.round(((lengthCm * widthCm * heightCm) / 1000) * ASSEMBLY_THRESHOLDS.usableVolumeFraction);
}

const range = (min: number, max: number) => (min <= max ? { min, max } : null);

/** Volume considerado no projeto: o informado, o das medidas, ou o mínimo sugerido (nessa ordem). */
export function resolveVolume(input: AssemblyInput, species: Pick<AssemblySpecies, 'adultSizeCm' | 'minVolumeL' | 'slug'>[]): number {
  if (input.volumeL) return input.volumeL;
  if (input.lengthCm && input.widthCm && input.heightCm) return usableVolumeFromDimensions(input.lengthCm, input.widthCm, input.heightCm);
  const totalCm = input.species.reduce((n, i) => n + (species.find((s) => s.slug === i.slug)?.adultSizeCm ?? 0) * i.count, 0);
  return ceilTo5(Math.max(...species.map((s) => s.minVolumeL), totalCm / ASSEMBLY_THRESHOLDS.cmPerLiterAttention));
}

export function buildReview(ctx: ReviewContext) {
  const { locale, input, species, compat, equipment, biome } = ctx;
  const plantCandidates = ctx.plants ?? [];
  const bySlug = new Map(species.map((s) => [s.slug, s]));
  const items = input.species.map((i) => ({ ...i, sp: bySlug.get(i.slug)! }));
  const alerts: AssemblyAlert[] = [];
  const add = (level: AlertLevel, code: string, params: Record<string, string | number> = {}, message?: string) =>
    alerts.push({ level, code, message: message ?? text(locale, `alert.${code}`, params) });

  // --- tamanho do tanque
  const totalFish = items.reduce((n, i) => n + i.count, 0);
  const totalCm = items.reduce((n, i) => n + i.sp.adultSizeCm * i.count, 0);
  const minVolumeL = Math.max(...species.map((s) => s.minVolumeL));
  const minLengthCm = Math.max(...species.map((s) => s.minTankLengthCm));
  const demanding = (key: 'minVolumeL' | 'minTankLengthCm') => species.find((s) => s[key] === Math.max(...species.map((x) => x[key])))!;
  const suggestedVolumeL = ceilTo5(Math.max(minVolumeL, totalCm / ASSEMBLY_THRESHOLDS.cmPerLiterAttention));

  const hasDims = !!(input.lengthCm && input.widthCm && input.heightCm);
  const fromDims = hasDims ? usableVolumeFromDimensions(input.lengthCm!, input.widthCm!, input.heightCm!) : null;
  const informed = input.volumeL ?? fromDims;
  const volumeL = informed ?? suggestedVolumeL;
  const volumeAssumed = informed == null;

  for (const i of items) {
    if (i.sp.waterType !== 'FRESH') add('PROBLEM', 'WATER_TYPE', { name: i.sp.commonName });
  }
  if (volumeAssumed) add('INFO', 'VOLUME_ASSUMED', { volume: suggestedVolumeL });
  if (!volumeAssumed && volumeL < minVolumeL) {
    add('PROBLEM', 'VOLUME_SMALL', { volume: volumeL, min: minVolumeL, name: demanding('minVolumeL').commonName });
  }
  if (input.lengthCm && input.lengthCm < minLengthCm) {
    add('PROBLEM', 'LENGTH_SHORT', { length: input.lengthCm, min: minLengthCm, name: demanding('minTankLengthCm').commonName });
  }

  // --- lotação
  const bioload = round1(totalCm / volumeL);
  const { cmPerLiterAttention: attn, cmPerLiterHigh: high } = ASSEMBLY_THRESHOLDS;
  const stockingLevel: 'OK' | 'ATTENTION' | 'HIGH' = bioload > high ? 'HIGH' : bioload > attn ? 'ATTENTION' : 'OK';
  if (!volumeAssumed && stockingLevel === 'HIGH') add('PROBLEM', 'OVERSTOCKED_HIGH', { load: bioload, limit: high });
  else if (!volumeAssumed && stockingLevel === 'ATTENTION') add('ATTENTION', 'OVERSTOCKED', { load: bioload, limit: attn });

  // --- grupo, plantas, saltos, dificuldade, bioma
  for (const i of items) {
    const name = i.sp.commonName;
    if (i.count < i.sp.minGroupSize) add('ATTENTION', 'GROUP_SMALL', { name, min: i.sp.minGroupSize, count: i.count });
    if (!input.planted && i.sp.needsPlants) add('ATTENTION', 'NEEDS_PLANTS', { name });
    if (input.planted && i.sp.eatsPlants) add('ATTENTION', 'EATS_PLANTS', { name });
    if (i.sp.jumps) add('INFO', 'JUMPS', { name });
    if (i.sp.difficulty === 'ADVANCED') add('INFO', 'ADVANCED', { name });
    if (biome && !i.sp.biomes.some((b) => b.slug === biome.slug)) add('INFO', 'BIOME_MISMATCH', { name, biome: biome.name });
  }

  // --- parâmetros em comum
  const temp = range(Math.max(...species.map((s) => s.tempMinC)), Math.min(...species.map((s) => s.tempMaxC)));
  const ph = range(Math.max(...species.map((s) => s.phMin)), Math.min(...species.map((s) => s.phMax)));
  const withGh = species.filter((s) => s.ghMin != null && s.ghMax != null);
  const gh = withGh.length ? range(Math.max(...withGh.map((s) => s.ghMin!)), Math.min(...withGh.map((s) => s.ghMax!))) : null;
  const parametersOk = !!temp && !!ph && (withGh.length === 0 || !!gh);
  if (!parametersOk) add('PROBLEM', 'PARAMS_NO_COMMON');
  const parameters = {
    ok: parametersOk,
    temperatureC: temp,
    ph,
    gh,
    /** Ponto de partida dentro da faixa comum: o meio, em passos de 0,5 °C. */
    suggestedTemperatureC: temp ? Math.round(((temp.min + temp.max) / 2) * 2) / 2 : null,
  };

  // --- plantas (só em projeto plantado)
  const eaters = items.filter((i) => i.sp.eatsPlants).map((i) => i.sp.commonName);
  const suggestedPlants = input.planted
    ? suggestPlants(plantCandidates, { temperatureC: temp, ph, heightCm: input.heightCm, eatsPlants: eaters.length > 0 })
    : [];
  if (input.planted && parametersOk && plantCandidates.length) {
    if (!suggestedPlants.length) add('ATTENTION', 'PLANTS_NONE');
    else if (eaters.length) add('INFO', 'PLANTS_FOR_EATERS', { names: eaters.join(', ') });
  }

  // --- compatibilidade (regra única, por pares)
  for (const pair of compat?.pairs ?? []) {
    for (const reason of pair.reasons) {
      if (reason.level === 'COMPATIBLE') continue;
      add(reason.level === 'INCOMPATIBLE' ? 'PROBLEM' : 'ATTENTION', `COMPAT_${reason.code}`, {}, reason.message);
    }
  }
  const order: Record<AlertLevel, number> = { PROBLEM: 0, ATTENTION: 1, INFO: 2 };
  alerts.sort((a, b) => order[a.level] - order[b.level]);
  const status: 'OK' | 'ATTENTION' | 'PROBLEM' = alerts.some((a) => a.level === 'PROBLEM') ? 'PROBLEM' : alerts.some((a) => a.level === 'ATTENTION') ? 'ATTENTION' : 'OK';

  // --- tanque e peso
  const [wMin, wMax] = ASSEMBLY_THRESHOLDS.weightKgPerLiter;
  const tank = {
    volumeL,
    volumeAssumed,
    minVolumeL,
    suggestedVolumeL,
    lengthCm: input.lengthCm ?? null,
    widthCm: input.widthCm ?? null,
    heightCm: input.heightCm ?? null,
    minLengthCm,
    volumeFromDimensionsL: fromDims,
    weightKg: { min: Math.round(wMin * volumeL), max: Math.round(wMax * volumeL) },
  };

  const stocking = { totalFish, totalAdultCm: round1(totalCm), cmPerLiter: bioload, level: stockingLevel };

  // --- lista de compras
  const jumpers = items.filter((i) => i.sp.jumps).map((i) => i.sp.commonName);
  const diets = [...new Set(items.map((i) => i.sp.diet))].map((d) => text(locale, `diet.${d}`));
  const substrate = hasDims
    ? (() => {
        const liters = Math.round(((input.lengthCm! * input.widthCm! * ASSEMBLY_THRESHOLDS.substrateLayerCm) / 1000) * 10) / 10;
        return text(locale, 'shop.substrate.detail', { liters, kg: Math.round(liters * ASSEMBLY_THRESHOLDS.sandKgPerLiter) });
      })()
    : text(locale, 'shop.substrate.generic');
  // Bomba é opcional (só se o filtro não bastar): vai com a nota da regra. Substrato já tem item próprio.
  const equipmentLine = (e: AssemblyEquipment) => ({
    key: e.slug,
    label: e.name,
    detail: e.type === 'PUMP' ? e.sizingNote : e.recommended ? `${e.recommended.min}–${e.recommended.max} ${e.recommended.unit}` : (e.sizingNote ?? null),
    guideSlug: e.guideSlug,
    optional: e.type === 'PUMP',
  });
  // Só entram na lista os tipos que todo projeto precisa. CO₂, fertilizante, substrato e hardscape têm item próprio
  // ou ficam fora (a ferramenta cobre low tech). Havendo mais de um tipo de filtro para o volume (esponja, interno,
  // hang-on...), vira um único item "Filtro" com as opções, para não parecer que é preciso comprar todos.
  const filters = equipment.filter((e) => e.type === 'FILTER');
  const equipmentLines = equipment
    .filter((e) => SHOPPING_TYPES.includes(e.type))
    .flatMap((e) => {
      if (e.type !== 'FILTER' || filters.length < 2) return [equipmentLine(e)];
      if (e !== filters[0]) return [];
      const r = filters[0].recommended;
      const options = text(locale, 'shop.filter.options', { names: filters.map((f) => f.name).join(', ') });
      return [{ key: 'filter', label: text(locale, 'shop.filter'), detail: r ? `${r.min}–${r.max} ${r.unit}. ${options}` : options, guideSlug: filters[0].guideSlug, optional: false }];
    });
  const shoppingList = [
    { key: 'tank', label: text(locale, 'shop.tank'), detail: text(locale, 'shop.tank.detail', { volume: Math.max(volumeL, minVolumeL) }), guideSlug: 'aquarium-selection-guide', optional: false },
    {
      key: 'lid',
      label: text(locale, 'shop.lid'),
      detail: jumpers.length ? text(locale, 'shop.lid.jumpers', { names: jumpers.join(', ') }) : null,
      guideSlug: null,
      optional: false,
    },
    ...equipmentLines,
    { key: 'substrate', label: text(locale, 'shop.substrate'), detail: substrate, guideSlug: 'aquarium-substrate-hardscape-guide', optional: false },
    { key: 'hardscape', label: text(locale, 'shop.hardscape'), detail: null, guideSlug: 'aquarium-substrate-hardscape-guide', optional: false },
    ...(input.planted
      ? [
          {
            key: 'plants',
            label: text(locale, 'shop.plants'),
            detail: suggestedPlants.length ? text(locale, 'shop.plants.list', { names: suggestedPlants.map((p) => p.commonName).join(', ') }) : text(locale, 'shop.plants.detail'),
            guideSlug: 'aquatic-plants-guide',
            optional: false,
          },
        ]
      : []),
    ...(suggestedPlants.some((p) => p.rootFeeder)
      ? [
          {
            key: 'root-tabs',
            label: text(locale, 'shop.roottabs'),
            detail: text(locale, 'shop.roottabs.detail', { names: suggestedPlants.filter((p) => p.rootFeeder).map((p) => p.commonName).join(', ') }),
            guideSlug: 'aquarium-co2-fertilization-guide',
            optional: true,
          },
        ]
      : []),
    { key: 'thermometer', label: text(locale, 'shop.thermometer'), detail: null, guideSlug: 'aquarium-heater-guide', optional: false },
    { key: 'conditioner', label: text(locale, 'shop.conditioner'), detail: null, guideSlug: 'water-test-kits-conditioners-guide', optional: false },
    ...(equipment.some((e) => e.type === 'TEST_KIT') ? [] : [{ key: 'tests', label: text(locale, 'shop.tests'), detail: null, guideSlug: 'water-test-kits-conditioners-guide', optional: false }]),
    { key: 'siphon', label: text(locale, 'shop.siphon'), detail: null, guideSlug: 'aquarium-tpa-guide', optional: false },
    { key: 'net', label: text(locale, 'shop.net'), detail: null, guideSlug: null, optional: false },
    { key: 'food', label: text(locale, 'shop.food'), detail: text(locale, 'shop.food.detail', { diets: diets.join(', ') }), guideSlug: null, optional: false },
  ];

  // --- cronograma (ciclagem e povoamento em dois grupos)
  const half = (i: (typeof items)[number], first: boolean) => (first ? Math.ceil(i.count / 2) : Math.floor(i.count / 2));
  const group = (first: boolean) =>
    items
      .map((i) => ({ n: half(i, first), name: i.sp.commonName }))
      .filter((g) => g.n > 0)
      .map((g) => `${g.n} ${g.name}`)
      .join(', ');
  const second = group(false);
  const schedule = [
    { key: 'SETUP', params: {} },
    { key: 'CYCLING', params: {} },
    { key: 'FIRST_GROUP', params: { fish: group(true) } },
    ...(second ? [{ key: 'SECOND_GROUP', params: { fish: second } }] : []),
    { key: 'ROUTINE', params: {} },
  ].map((s) => ({
    key: s.key,
    when: text(locale, `schedule.${s.key}.when`),
    title: text(locale, `schedule.${s.key}.title`),
    text: text(locale, `schedule.${s.key}.text`, s.params as Record<string, string>),
  }));

  // --- artigos de apoio
  const slugs = new Set<string>([
    'how-to-choose-compatible-fish',
    'aquarium-cycling-guide',
    'aquarium-tpa-guide',
    'aquarium-stand-location-guide',
    ...(input.planted ? ['aquatic-plants-guide'] : []),
    ...shoppingList.map((s) => s.guideSlug).filter((s): s is string => !!s),
  ]);
  const articles = [...slugs].filter(hasArticleTitle).map((slug) => ({ slug, title: text(locale, `article.${slug}`) }));

  return {
    locale,
    status,
    alerts,
    tank,
    stocking,
    parameters,
    fish: items.map((i) => ({
      slug: i.slug,
      commonName: i.sp.commonName,
      scientificName: i.sp.scientificName,
      count: i.count,
      sex: i.sex ?? null,
      adultSizeCm: i.sp.adultSizeCm,
      minGroupSize: i.sp.minGroupSize,
      layers: i.sp.layers,
      temperament: i.sp.temperament,
      difficulty: i.sp.difficulty,
      temperatureC: { min: i.sp.tempMinC, max: i.sp.tempMaxC },
      ph: { min: i.sp.phMin, max: i.sp.phMax },
      gh: i.sp.ghMin != null && i.sp.ghMax != null ? { min: i.sp.ghMin, max: i.sp.ghMax } : null,
    })),
    biome,
    planted: !!input.planted,
    plants: suggestedPlants.map((p) => ({
      slug: p.slug,
      commonName: p.commonName,
      scientificName: p.scientificName,
      growthForm: p.growthForm,
      placement: p.placement,
      maxHeightCm: p.maxHeightCm,
      light: p.light,
      co2: p.co2,
      difficulty: p.difficulty,
      rootFeeder: p.rootFeeder,
      imageUrl: p.imageUrl,
    })),
    equipment: equipment.map((e) => ({ ...e })),
    shoppingList,
    schedule,
    articles,
    compatibilityLevel: compat?.level ?? 'COMPATIBLE',
  };
}

export type AssemblyReview = ReturnType<typeof buildReview>;
