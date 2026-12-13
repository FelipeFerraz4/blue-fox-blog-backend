import { DEFAULT_LOCALE } from '../common/locale';

/**
 * Textos do motor de montagem (alertas, cronograma, lista de compras, referências) por idioma.
 * Idioma novo = novo bloco aqui (o resto do motor não muda). Sem tradução, cai no pt-BR.
 * Os marcadores {nome} são trocados por `text()`.
 */
type Dict = Record<string, string>;

const PT: Dict = {
  // alertas
  'alert.VOLUME_SMALL': 'O volume de {volume} L é menor que o mínimo de {min} L que {name} pede.',
  'alert.LENGTH_SHORT': 'O comprimento de {length} cm é menor que os {min} cm que {name} pede.',
  'alert.GROUP_SMALL': '{name} vive em grupo: use pelo menos {min} (você escolheu {count}).',
  'alert.OVERSTOCKED': 'Lotação alta: {load} cm de peixe adulto por litro (referência: até {limit}). Aumente o volume ou reduza os peixes.',
  'alert.OVERSTOCKED_HIGH': 'Lotação muito alta: {load} cm de peixe adulto por litro (o limite de referência é {limit}). Aumente o volume ou reduza os peixes.',
  'alert.PARAMS_NO_COMMON': 'Não existe temperatura e pH que sirvam a todas as espécies escolhidas.',
  'alert.WATER_TYPE': '{name} não é de água doce, e a ferramenta cobre só água doce por enquanto.',
  'alert.NEEDS_PLANTS': '{name} precisa de plantas ou esconderijos: considere um aquário plantado.',
  'alert.EATS_PLANTS': '{name} come plantas: em aquário plantado, elas podem ser destruídas.',
  'alert.JUMPS': '{name} salta: mantenha o aquário tampado.',
  'alert.ADVANCED': '{name} é de dificuldade avançada: confirme que você tem experiência.',
  'alert.VOLUME_ASSUMED': 'Você ainda não informou o volume: os equipamentos foram calculados para {volume} L, o mínimo sugerido.',
  'alert.BIOME_MISMATCH': '{name} não é típico do bioma {biome}.',
  // cronograma
  'schedule.SETUP.title': 'Montagem e início da ciclagem',
  'schedule.SETUP.when': 'Semana 0',
  'schedule.SETUP.text': 'Monte o aquário, condicione a água, ligue filtro e aquecedor e comece a ciclagem, sem peixes.',
  'schedule.CYCLING.title': 'Ciclagem',
  'schedule.CYCLING.when': 'Semanas 1 a 6 (em geral 4 a 6)',
  'schedule.CYCLING.text': 'Meça amônia e nitrito a cada 1 ou 2 dias. A ciclagem termina quando os dois ficam em zero e aparece nitrato.',
  'schedule.FIRST_GROUP.title': 'Primeiro grupo de peixes',
  'schedule.FIRST_GROUP.when': 'Quando amônia e nitrito estiverem em zero',
  'schedule.FIRST_GROUP.text': 'Coloque cerca de metade dos peixes: {fish}. Aclimate devagar e, se puder, faça quarentena.',
  'schedule.SECOND_GROUP.title': 'Segundo grupo de peixes',
  'schedule.SECOND_GROUP.when': '1 a 2 semanas depois',
  'schedule.SECOND_GROUP.text': 'Complete a população: {fish}. Meça amônia e nitrito antes e depois.',
  'schedule.ROUTINE.title': 'Rotina',
  'schedule.ROUTINE.when': 'Daí em diante',
  'schedule.ROUTINE.text': 'Troca parcial de água toda semana, limpeza do filtro quando a vazão cair e testes a cada 2 a 4 semanas.',
  // lista de compras
  'shop.tank': 'Aquário',
  'shop.tank.detail': 'Mínimo de {volume} L',
  'shop.lid': 'Tampa ou vedação',
  'shop.lid.jumpers': 'Obrigatória: {names} saltam',
  'shop.substrate': 'Substrato',
  'shop.substrate.detail': 'cerca de {liters} L (≈ {kg} kg de areia), camada de 4 cm',
  'shop.substrate.generic': 'Camada de 3 a 5 cm',
  'shop.hardscape': 'Troncos e rochas (hardscape)',
  'shop.plants': 'Plantas',
  'shop.plants.detail': 'Com baixa tecnologia, prefira espécies resistentes e plantas flutuantes',
  'shop.thermometer': 'Termômetro',
  'shop.conditioner': 'Anticloro (condicionador de água)',
  'shop.tests': 'Testes de amônia, nitrito e nitrato',
  'shop.siphon': 'Sifão e balde exclusivo para o aquário',
  'shop.net': 'Rede',
  'shop.food': 'Alimento adequado às espécies',
  'shop.food.detail': '{diets}',
  'diet.HERBIVORE': 'herbívoros',
  'diet.OMNIVORE': 'onívoros',
  'diet.CARNIVORE': 'carnívoros',
  // artigos
  'article.aquarium-cycling-guide': 'Ciclagem do aquário',
  'article.aquarium-tpa-guide': 'Troca parcial de água (TPA)',
  'article.how-to-choose-compatible-fish': 'Como escolher peixes compatíveis',
  'article.aquarium-selection-guide': 'Como escolher o aquário',
  'article.aquarium-size': 'Tamanhos de aquário',
  'article.aquarium-stand-location-guide': 'Móvel de suporte e local do aquário',
  'article.aquarium-heater-guide': 'Aquecedor de aquário',
  'article.aquarium-lighting-guide': 'Iluminação de aquário',
  'article.aquarium-substrate-hardscape-guide': 'Substrato e hardscape',
  'article.aquarium-pumps-aeration-guide': 'Bombas, aeração e circulação',
  'article.water-test-kits-conditioners-guide': 'Testes de água e condicionadores',
  'article.how-to-choose-aquarium-filter': 'Como escolher o filtro',
  'article.aquatic-plants-guide': 'Guia de plantas aquáticas',
  'article.community-aquarium-guide': 'Aquário comunitário',
  'article.aquarium-shopping-list-by-size': 'Lista de compras por tamanho',
};

const EN: Dict = {
  'alert.VOLUME_SMALL': 'The {volume} L volume is below the {min} L minimum that {name} needs.',
  'alert.LENGTH_SHORT': 'The {length} cm length is below the {min} cm that {name} needs.',
  'alert.GROUP_SMALL': '{name} lives in groups: use at least {min} (you chose {count}).',
  'alert.OVERSTOCKED': 'High stocking: {load} cm of adult fish per litre (reference: up to {limit}). Increase the volume or reduce the fish.',
  'alert.OVERSTOCKED_HIGH': 'Very high stocking: {load} cm of adult fish per litre (the reference limit is {limit}). Increase the volume or reduce the fish.',
  'alert.PARAMS_NO_COMMON': 'There is no temperature and pH that suits all the chosen species.',
  'alert.WATER_TYPE': '{name} is not a freshwater fish, and the tool only covers freshwater for now.',
  'alert.NEEDS_PLANTS': '{name} needs plants or hiding places: consider a planted tank.',
  'alert.EATS_PLANTS': '{name} eats plants: in a planted tank they may be destroyed.',
  'alert.JUMPS': '{name} jumps: keep the tank covered.',
  'alert.ADVANCED': '{name} is advanced difficulty: make sure you have the experience.',
  'alert.VOLUME_ASSUMED': 'You have not entered a volume yet: equipment was sized for {volume} L, the suggested minimum.',
  'alert.BIOME_MISMATCH': '{name} is not typical of the {biome} biome.',
  'schedule.SETUP.title': 'Set-up and start of cycling',
  'schedule.SETUP.when': 'Week 0',
  'schedule.SETUP.text': 'Set up the tank, condition the water, switch on the filter and heater and start cycling, with no fish.',
  'schedule.CYCLING.title': 'Cycling',
  'schedule.CYCLING.when': 'Weeks 1 to 6 (usually 4 to 6)',
  'schedule.CYCLING.text': 'Measure ammonia and nitrite every 1 or 2 days. Cycling is done when both read zero and nitrate appears.',
  'schedule.FIRST_GROUP.title': 'First group of fish',
  'schedule.FIRST_GROUP.when': 'When ammonia and nitrite are zero',
  'schedule.FIRST_GROUP.text': 'Add about half of the fish: {fish}. Acclimatise slowly and, if you can, quarantine.',
  'schedule.SECOND_GROUP.title': 'Second group of fish',
  'schedule.SECOND_GROUP.when': '1 to 2 weeks later',
  'schedule.SECOND_GROUP.text': 'Complete the stocking: {fish}. Measure ammonia and nitrite before and after.',
  'schedule.ROUTINE.title': 'Routine',
  'schedule.ROUTINE.when': 'From then on',
  'schedule.ROUTINE.text': 'Partial water change every week, clean the filter when the flow drops and test every 2 to 4 weeks.',
  'shop.tank': 'Aquarium',
  'shop.tank.detail': 'Minimum {volume} L',
  'shop.lid': 'Lid or cover',
  'shop.lid.jumpers': 'Required: {names} jump',
  'shop.substrate': 'Substrate',
  'shop.substrate.detail': 'about {liters} L (≈ {kg} kg of sand), 4 cm layer',
  'shop.substrate.generic': 'A layer of 3 to 5 cm',
  'shop.hardscape': 'Driftwood and rocks (hardscape)',
  'shop.plants': 'Plants',
  'shop.plants.detail': 'With low tech, prefer hardy species and floating plants',
  'shop.thermometer': 'Thermometer',
  'shop.conditioner': 'Dechlorinator (water conditioner)',
  'shop.tests': 'Ammonia, nitrite and nitrate tests',
  'shop.siphon': 'Siphon and a bucket just for the aquarium',
  'shop.net': 'Net',
  'shop.food': 'Food suited to the species',
  'shop.food.detail': '{diets}',
  'diet.HERBIVORE': 'herbivores',
  'diet.OMNIVORE': 'omnivores',
  'diet.CARNIVORE': 'carnivores',
  'article.aquarium-cycling-guide': 'Aquarium cycling',
  'article.aquarium-tpa-guide': 'Partial water changes',
  'article.how-to-choose-compatible-fish': 'How to choose compatible fish',
  'article.aquarium-selection-guide': 'How to choose an aquarium',
  'article.aquarium-size': 'Aquarium sizes',
  'article.aquarium-stand-location-guide': 'Stand and aquarium location',
  'article.aquarium-heater-guide': 'Aquarium heaters',
  'article.aquarium-lighting-guide': 'Aquarium lighting',
  'article.aquarium-substrate-hardscape-guide': 'Substrate and hardscape',
  'article.aquarium-pumps-aeration-guide': 'Pumps, aeration and circulation',
  'article.water-test-kits-conditioners-guide': 'Water tests and conditioners',
  'article.how-to-choose-aquarium-filter': 'How to choose a filter',
  'article.aquatic-plants-guide': 'Aquatic plants guide',
  'article.community-aquarium-guide': 'Community aquarium',
  'article.aquarium-shopping-list-by-size': 'Shopping list by tank size',
};

const DICTS: Record<string, Dict> = { 'pt-BR': PT, en: EN };

/** Número no idioma (vírgula decimal em pt-BR, ponto em inglês), com até 2 casas. */
export function formatNumber(locale: string, value: number): string {
  return new Intl.NumberFormat(DICTS[locale] ? locale : DEFAULT_LOCALE, { maximumFractionDigits: 2 }).format(value);
}

/** Texto no idioma pedido (fallback pt-BR), com {marcadores} trocados por `params` (números já formatados). */
export function text(locale: string, key: string, params: Record<string, string | number> = {}): string {
  const raw = (DICTS[locale] ?? DICTS[DEFAULT_LOCALE])[key] ?? DICTS[DEFAULT_LOCALE][key] ?? key;
  return raw.replace(/\{(\w+)\}/g, (_, name: string) => {
    const v = params[name];
    return v === undefined ? `{${name}}` : typeof v === 'number' ? formatNumber(locale, v) : String(v);
  });
}

export const hasArticleTitle = (slug: string) => `article.${slug}` in PT;
