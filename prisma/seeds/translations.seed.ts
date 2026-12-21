import { PrismaClient } from '@prisma/client';

/**
 * Traduções em inglês dos títulos/descrições dos posts e dos nomes das categorias.
 * `update: {}`: o seed só cria; traduções editadas depois pela API são preservadas.
 * O texto dos artigos em inglês fica no front (componente de cada artigo).
 */
const POSTS_EN: Record<string, { title: string; description: string }> = {
  '9f000001-28ab-4add-bbbb-112233445566': {
    title: 'Complete Guide: How to Choose the Right Aquarium for Your Project',
    description: 'Learn how to choose the right aquarium: materials and the factors that affect looks, durability and the well-being of your fish.',
  },
  '9f000002-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Sizes: A Guide to Dimensions and Proportions',
    description: 'See how dimensions affect lighting and fish choice, with proportions for beginners, aquascaping and large tanks.',
  },
  '9f000003-28ab-4add-bbbb-112233445566': {
    title: 'Bowing Aquarium Glass: Understanding the Danger',
    description: 'Find out why aquarium glass bows outward and how euro braces and cross braces can save your tank.',
  },
  '9f000004-28ab-4add-bbbb-112233445566': {
    title: 'Betta Fish: 7 Essential Care Tips for a Longer Life',
    description: 'The 7 essential care tips to keep your betta healthy for longer: better water, diet and tank setup.',
  },
  '9f000005-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Filters: How to Choose the Best Type for You',
    description: 'Hang-on, canister or sump? Find the right filter for your tank and avoid the myth of a filter that replaces water changes.',
  },
  '9f000006-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Filtration: A Practical Guide to Every Type',
    description: 'Understand mechanical, biological, chemical and UV filtration and how to combine them to keep your tank water healthy.',
  },
  '9f000007-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Water Changes: A Step-by-Step Guide',
    description: 'Why partial water changes matter and a safe step-by-step routine to refresh your aquarium.',
  },
  '9f000008-28ab-4add-bbbb-112233445566': {
    title: 'Tetra Fish: What You Need to Know Before Buying',
    description: 'Thinking about buying tetras? Learn about schooling behaviour, tank size and water parameters first.',
  },
  '9f000009-28ab-4add-bbbb-112233445566': {
    title: 'Community Aquarium: A Step-by-Step Guide',
    description: 'Dreaming of a community tank? A practical guide to filtration, tank size and choosing fish that get along.',
  },
  '9f00000a-28ab-4add-bbbb-112233445566': {
    title: 'Planted Aquarium: A Beginner’s Guide',
    description: 'How to set up a planted tank: light, CO₂ and nutrients, the easiest plants to start with and how to prevent algae.',
  },
  '9f00000b-28ab-4add-bbbb-112233445566': {
    title: 'Freshwater or Saltwater: Which Aquarium Should You Start With?',
    description: 'Compare cost, upkeep and difficulty of freshwater and marine aquariums, and see why freshwater is the best place to start.',
  },
  '9f00000c-28ab-4add-bbbb-112233445566': {
    title: 'Low Tech or High Tech Aquarium: Which One to Choose?',
    description: 'See what changes in equipment, cost and upkeep between low tech and high tech aquariums, and which suits a beginner.',
  },
  '9f00000d-28ab-4add-bbbb-112233445566': {
    title: 'Planted or Decorative Aquarium: Pros, Cons and Costs',
    description: 'Compare planted and decorative aquariums on cost, upkeep and fish well-being, and see how to combine plants, driftwood and rocks.',
  },
  '9f00000e-28ab-4add-bbbb-112233445566': {
    title: 'Hobby or Breeding Aquarium: What Changes?',
    description: 'Understand the differences in structure, routine and cost between keeping a hobby aquarium and breeding fish, and why to start with the hobby.',
  },
  '9f00000f-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Cycling: How to Do It, Step by Step',
    description: 'Learn the nitrogen cycle and how to cycle an aquarium without fish, with tests, timings and the most common mistakes that kill first fish.',
  },
  '9f000010-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Biomes: How to Set Up a Biotope Aquarium',
    description: 'Find out what a biome aquarium is, what defines each environment and how to choose between the Amazon, Southeast Asia and African lakes.',
  },
  '9f000011-28ab-4add-bbbb-112233445566': {
    title: 'Amazon Aquarium: Water, Plants and Fish of the Biome',
    description: 'Set up an Amazon-inspired aquarium: soft, acidic water, driftwood, dry leaves, floating plants and fish such as tetras and corydoras.',
  },
  '9f000012-28ab-4add-bbbb-112233445566': {
    title: 'Southeast Asia Aquarium: Betta, Gouramis and Plenty of Plants',
    description: 'Set up an aquarium inspired by Southeast Asian rice paddies: warm, still water, dense vegetation, gentle flow and fish such as Betta and rasboras.',
  },
  '9f000013-28ab-4add-bbbb-112233445566': {
    title: 'African Lakes Aquarium: Rocks, Hard Water and Cichlids',
    description: 'Set up an aquarium inspired by lakes Malawi and Tanganyika: hard, alkaline water, rocks, generous filtration and colourful cichlids.',
  },
  '9f000014-28ab-4add-bbbb-112233445566': {
    title: 'Fish Families: How They Help You Choose Your Aquarium',
    description: 'Learn what a fish family is and meet tetras, cyprinids, livebearers, corydoras, plecos, gouramis and cichlids to choose better for your tank.',
  },
  '9f000015-28ab-4add-bbbb-112233445566': {
    title: 'How to Choose Compatible Fish: The 6 Checks',
    description: 'Learn the six checks before mixing fish: water, temperament, size, fins, group and space, and how to read compatible, attention and incompatible.',
  },
  '9f000016-28ab-4add-bbbb-112233445566': {
    title: 'Cyprinids: Rasboras, Barbs and Danios in the Aquarium',
    description: 'Meet aquarium cyprinids: calm rasboras, tireless danios and barbs that range from peaceful to fin nippers. Care and compatibility.',
  },
  '9f000017-28ab-4add-bbbb-112233445566': {
    title: 'Livebearers: Guppy, Platy, Molly and Swordtail',
    description: 'A guide to livebearers: hard water, male-to-female ratio, what to do with the fry and how to choose between guppy, platy, molly and swordtail.',
  },
  '9f000018-28ab-4add-bbbb-112233445566': {
    title: 'Corydoras: A Care Guide for Bottom-Dwelling Catfish',
    description: 'All about corydoras: why they need a group, fine sand, sinking food and why they are not leftover-food cleaners.',
  },
  '9f000019-28ab-4add-bbbb-112233445566': {
    title: 'Plecos and Otocinclus: What to Know Before You Buy',
    description: 'Plecos and otocinclus are not miracle cleaners. See how big each gets, the right diet and how to avoid losing the fish.',
  },
  '9f00001a-28ab-4add-bbbb-112233445566': {
    title: 'Cichlids: Angelfish, Rams and African Cichlids',
    description: 'Meet the cichlids: angelfish, rams and African cichlids. Behaviour, territory, tank size and what to keep them with.',
  },
  '9f00001b-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Heaters: Power, Thermostat and Safety',
    description: 'How to choose and place an aquarium heater: watts per litre, thermostat, one or two heaters and safety care.',
  },
  '9f00001c-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Lighting: LED, Photoperiod and Plants',
    description: 'How to choose aquarium lighting: LED, watts per litre, colour temperature, photoperiod and how to avoid algae in planted or decorative tanks.',
  },
  '9f00001d-28ab-4add-bbbb-112233445566': {
    title: 'Substrate and Hardscape: Sand, Gravel, Driftwood and Rocks',
    description: 'How to choose aquarium substrate and hardscape: sand, gravel or nutrient-rich, how much to use, safe driftwood and rocks and their effect on the water.',
  },
  '9f00001e-28ab-4add-bbbb-112233445566': {
    title: 'CO₂ and Fertilisation in a Planted Tank: When It Is Worth It',
    description: 'Understand CO₂ and fertilisation in a planted tank: when it is worth it (high tech), how to balance light, CO₂ and nutrients and the risks to fish.',
  },
  '9f00001f-28ab-4add-bbbb-112233445566': {
    title: 'Pumps, Aeration and Circulation: How to Move the Water',
    description: 'Understand circulation, pumps and aeration in the aquarium: total flow, dead spots, when to add a pump and how to match flow to the fish.',
  },
  '9f000020-28ab-4add-bbbb-112233445566': {
    title: 'Water Tests and Conditioners: What to Measure and When',
    description: 'Which water tests to use in the aquarium (ammonia, nitrite, nitrate, pH, GH), how often to measure, what each conditioner does and how to read the results.',
  },
  '9f000021-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Stand and Location: Weight, Level and Safety',
    description: 'How much a set-up aquarium weighs, how to choose a stand and the best place in the house: levelling, sun, sockets and floor safety.',
  },
  '9f000022-28ab-4add-bbbb-112233445566': {
    title: 'Aquarium Shopping List by Size: the Complete Kit',
    description: 'What to buy to set up a 40, 100 or 200 litre aquarium: filter, heater, light, substrate, tests and weight, with the sizing rules.',
  },
};

const CATEGORIES_EN: Record<string, { name: string; description: string }> = {
  'c1111111-28ab-4add-aaaa-112233445566': {
    name: 'Aquarium Equipment',
    description: 'Articles and guides about equipment, glass, filters and the physical setup of aquariums.',
  },
  'c2222222-28ab-4add-aaaa-112233445566': {
    name: 'Fishkeeping Basics',
    description: 'Essential concepts and first steps for setting up and cycling the ecosystem.',
  },
  'c3333333-28ab-4add-aaaa-112233445566': {
    name: 'Aquarium Problems',
    description: 'Diagnosis and solutions for classic problems such as bowing glass, leaks and algae.',
  },
  'c4444444-28ab-4add-aaaa-112233445566': {
    name: 'Fish Care',
    description: 'Species-specific guides on behaviour, feeding, ideal parameters and lifespan.',
  },
  'c5555555-28ab-4add-aaaa-112233445566': {
    name: 'Aquarium Biomes',
    description: 'Natural environments that inspire biotope aquariums: water, decoration, plants and fish of each biome.',
  },
};

const CATEGORIES_ES: Record<string, { name: string; description: string }> = {
  'c1111111-28ab-4add-aaaa-112233445566': {
    name: 'Equipamiento de Acuario',
    description: 'Artículos y guías sobre equipamiento, vidrios, filtros y la estructura física de los acuarios.',
  },
  'c2222222-28ab-4add-aaaa-112233445566': {
    name: 'Fundamentos del Acuarismo',
    description: 'Conceptos esenciales y primeros pasos para montar y ciclar el ecosistema.',
  },
  'c3333333-28ab-4add-aaaa-112233445566': {
    name: 'Problemas en el Acuario',
    description: 'Diagnóstico y soluciones para problemas clásicos como vidrio abombado, fugas y algas.',
  },
  'c4444444-28ab-4add-aaaa-112233445566': {
    name: 'Cuidado de Peces',
    description: 'Guías específicas por especie sobre comportamiento, alimentación, parámetros ideales y longevidad.',
  },
  'c5555555-28ab-4add-aaaa-112233445566': {
    name: 'Biomas de Acuario',
    description: 'Entornos naturales que inspiran acuarios biotopo: agua, decoración, plantas y peces de cada bioma.',
  },
};

const POSTS_ES: Record<string, { title: string; description: string }> = {
  '9f000001-28ab-4add-bbbb-112233445566': {
    title: 'Guía Completa: Cómo Elegir el Acuario Ideal para tu Proyecto',
    description: 'Aprende a elegir el acuario ideal: materiales y los factores que influyen en la estética, durabilidad y bienestar de los peces.',
  },
  '9f000002-28ab-4add-bbbb-112233445566': {
    title: 'Tamaños de Acuario: Guía de Medidas y Proporciones',
    description: 'Descubre cómo las medidas influyen en la iluminación y elección de peces, con proporciones para principiantes, aquascaping y acuarios grandes.',
  },
  '9f000003-28ab-4add-bbbb-112233445566': {
    title: 'Vidrio del Acuario Abombado: Entiende el Peligro',
    description: 'Descubre por qué el vidrio del acuario se abomba y cómo los refuerzos perimetrales y transversales pueden salvar tu acuario.',
  },
  '9f000004-28ab-4add-bbbb-112233445566': {
    title: 'Pez Betta: 7 Cuidados Esenciales para que Viva Más',
    description: 'Los 7 cuidados esenciales para mantener a tu betta sano por más tiempo: mejor agua, alimentación y montaje.',
  },
  '9f000005-28ab-4add-bbbb-112233445566': {
    title: 'Filtros para Acuario: Cómo Elegir el Mejor Tipo para Ti',
    description: '¿Hang-on, canister o sump? Descubre el filtro ideal para tu acuario y evita el mito del filtro que sustituye los cambios de agua.',
  },
  '9f000006-28ab-4add-bbbb-112233445566': {
    title: 'Filtración en Acuarios: Guía Práctica de Cada Tipo',
    description: 'Entiende la filtración mecánica, biológica, química y UV y cómo combinarlas para mantener sana el agua de tu acuario.',
  },
  '9f000007-28ab-4add-bbbb-112233445566': {
    title: 'Cambios de Agua en el Acuario: Guía Paso a Paso',
    description: 'Por qué importan los cambios parciales de agua y una rutina segura paso a paso para renovar tu acuario.',
  },
  '9f000008-28ab-4add-bbbb-112233445566': {
    title: 'Pez Tetra: Qué Debes Saber Antes de Comprar',
    description: '¿Piensas comprar tetras? Conoce antes su comportamiento en cardumen, tamaño del acuario y parámetros del agua.',
  },
  '9f000009-28ab-4add-bbbb-112233445566': {
    title: 'Acuario Comunitario: Guía Paso a Paso',
    description: '¿Sueñas con un acuario comunitario? Guía práctica sobre filtración, tamaño y cómo elegir peces compatibles.',
  },
  '9f00000a-28ab-4add-bbbb-112233445566': {
    title: 'Acuario Plantado: Guía para Principiantes',
    description: 'Cómo montar un acuario plantado: luz, CO₂ y nutrientes, las plantas más fáciles para empezar y cómo evitar algas.',
  },
  '9f00000b-28ab-4add-bbbb-112233445566': {
    title: 'Agua Dulce o Agua Salada: ¿Con qué Acuario Empezar?',
    description: 'Compara costo, mantenimiento y dificultad entre acuarios de agua dulce y marinos, y descubre por qué conviene empezar por agua dulce.',
  },
  '9f00000c-28ab-4add-bbbb-112233445566': {
    title: 'Acuario Low Tech o High Tech: ¿Cuál Elegir?',
    description: 'Descubre qué cambia en equipamiento, costo y mantenimiento entre acuarios low tech y high tech, y cuál conviene para empezar.',
  },
  '9f00000d-28ab-4add-bbbb-112233445566': {
    title: 'Acuario Plantado o Decorativo: Ventajas, Desventajas y Costos',
    description: 'Compara acuarios plantados y decorativos en costo, mantenimiento y bienestar de los peces, y aprende a combinar plantas, troncos y rocas.',
  },
  '9f00000e-28ab-4add-bbbb-112233445566': {
    title: 'Acuario de Hobby o de Cría: ¿Qué Cambia?',
    description: 'Entiende las diferencias en estructura, rutina y costo entre mantener un acuario de hobby y criar peces, y por qué empezar por el hobby.',
  },
  '9f00000f-28ab-4add-bbbb-112233445566': {
    title: 'Ciclado del Acuario: Cómo Hacerlo Paso a Paso',
    description: 'Aprende el ciclo del nitrógeno y cómo ciclar un acuario sin peces, con pruebas, plazos y los errores comunes que matan a los primeros peces.',
  },
  '9f000010-28ab-4add-bbbb-112233445566': {
    title: 'Biomas de Acuario: Cómo Montar un Acuario Biotopo',
    description: 'Descubre qué es un acuario por bioma, qué define cada entorno y cómo elegir entre Amazonía, Sudeste Asiático y lagos africanos.',
  },
  '9f000011-28ab-4add-bbbb-112233445566': {
    title: 'Acuario Amazónico: Agua, Plantas y Peces del Bioma',
    description: 'Monta un acuario inspirado en la Amazonía: agua blanda y ácida, troncos, hojas secas, plantas flotantes y peces como tetras y corydoras.',
  },
  '9f000012-28ab-4add-bbbb-112233445566': {
    title: 'Acuario del Sudeste Asiático: Betta, Guramis y Muchas Plantas',
    description: 'Monta un acuario inspirado en los arrozales del Sudeste Asiático: agua cálida y tranquila, vegetación densa, corriente suave y peces como Betta y rasboras.',
  },
  '9f000013-28ab-4add-bbbb-112233445566': {
    title: 'Acuario de Lagos Africanos: Rocas, Agua Dura y Cíclidos',
    description: 'Monta un acuario inspirado en los lagos Malaui y Tanganica: agua dura y alcalina, rocas, filtración generosa y cíclidos coloridos.',
  },
  '9f000014-28ab-4add-bbbb-112233445566': {
    title: 'Familias de Peces: Cómo Ayudan a Elegir tu Acuario',
    description: 'Aprende qué es una familia de peces y conoce tetras, ciprínidos, poecílidos, corydoras, loricáridos, guramis y cíclidos para elegir mejor.',
  },
  '9f000015-28ab-4add-bbbb-112233445566': {
    title: 'Cómo Elegir Peces Compatibles: Las 6 Verificaciones',
    description: 'Conoce las seis verificaciones antes de mezclar peces: agua, temperamento, tamaño, aletas, grupo y espacio, y cómo leer compatible, atención e incompatible.',
  },
  '9f000016-28ab-4add-bbbb-112233445566': {
    title: 'Ciprínidos: Rasboras, Barbos y Danios en el Acuario',
    description: 'Conoce los ciprínidos de acuario: rasboras tranquilas, danios incansables y barbos desde pacíficos hasta mordedores de aletas. Cuidados y compatibilidad.',
  },
  '9f000017-28ab-4add-bbbb-112233445566': {
    title: 'Poecílidos: Guppy, Platy, Molly y Cola de Espada',
    description: 'Guía de poecílidos: agua dura, proporción entre machos y hembras, qué hacer con las crías y cómo elegir entre guppy, platy, molly y cola de espada.',
  },
  '9f000018-28ab-4add-bbbb-112233445566': {
    title: 'Corydoras: Guía de Cuidados para Peces de Fondo',
    description: 'Todo sobre corydoras: por qué necesitan grupo, arena fina, alimento que se hunde y por qué no son limpiadores de restos.',
  },
  '9f000019-28ab-4add-bbbb-112233445566': {
    title: 'Plecos y Otocinclus: Qué Saber Antes de Comprar',
    description: 'Plecos y otocinclus no son limpiadores milagrosos. Descubre cuánto crece cada uno, la dieta adecuada y cómo evitar pérdidas.',
  },
  '9f00001a-28ab-4add-bbbb-112233445566': {
    title: 'Cíclidos: Pez Ángel, Ramirezi y Cíclidos Africanos',
    description: 'Conoce los cíclidos: pez ángel, ramirezi y cíclidos africanos. Comportamiento, territorio, tamaño del acuario y con qué peces conviven.',
  },
  '9f00001b-28ab-4add-bbbb-112233445566': {
    title: 'Calentadores para Acuario: Potencia, Termostato y Seguridad',
    description: 'Cómo elegir y colocar un calentador de acuario: vatios por litro, termostato, uno o dos calentadores y cuidados de seguridad.',
  },
  '9f00001c-28ab-4add-bbbb-112233445566': {
    title: 'Iluminación para Acuario: LED, Fotoperíodo y Plantas',
    description: 'Cómo elegir la iluminación del acuario: LED, vatios por litro, temperatura de color, fotoperíodo y cómo evitar algas en acuarios plantados o decorativos.',
  },
  '9f00001d-28ab-4add-bbbb-112233445566': {
    title: 'Sustrato y Hardscape: Arena, Grava, Troncos y Rocas',
    description: 'Cómo elegir el sustrato y el hardscape del acuario: arena, grava o sustrato nutritivo, cuánta cantidad usar, troncos y rocas seguros y su efecto en el agua.',
  },
  '9f00001e-28ab-4add-bbbb-112233445566': {
    title: 'CO₂ y Fertilización en Acuario Plantado: Cuándo Vale la Pena',
    description: 'Entiende el CO₂ y la fertilización en acuarios plantados: cuándo vale la pena (high tech), cómo equilibrar luz, CO₂ y nutrientes y los riesgos para los peces.',
  },
  '9f00001f-28ab-4add-bbbb-112233445566': {
    title: 'Bombas, Aireación y Circulación: Cómo Mover el Agua',
    description: 'Entiende la circulación, las bombas y la aireación en el acuario: caudal total, zonas muertas, cuándo añadir una bomba y cómo adaptar el flujo a los peces.',
  },
  '9f000020-28ab-4add-bbbb-112233445566': {
    title: 'Pruebas de Agua y Acondicionadores: Qué Medir y Cuándo',
    description: 'Qué pruebas de agua usar en el acuario (amoniaco, nitrito, nitrato, pH, GH), con qué frecuencia medir, qué hace cada acondicionador y cómo leer los resultados.',
  },
  '9f000021-28ab-4add-bbbb-112233445566': {
    title: 'Mueble y Ubicación del Acuario: Peso, Nivelación y Seguridad',
    description: 'Cuánto pesa un acuario montado, cómo elegir el mueble y el mejor lugar de la casa: nivelación, sol, enchufes y seguridad del suelo.',
  },
  '9f000022-28ab-4add-bbbb-112233445566': {
    title: 'Lista de Compras por Tamaño de Acuario: el Kit Completo',
    description: 'Qué comprar para montar un acuario de 40, 100 o 200 litros: filtro, calentador, luz, sustrato, pruebas y peso, con las reglas de dimensionamiento.',
  },
};

export const POST_LOCALES: Record<string, Record<string, { title: string; description: string }>> = {
  en: POSTS_EN,
  es: POSTS_ES,
};

export const CATEGORY_LOCALES: Record<string, Record<string, { name: string; description: string }>> = {
  en: CATEGORIES_EN,
  es: CATEGORIES_ES,
};

export async function seedTranslations(prisma: PrismaClient) {
  console.log('  → Populando traduções (en, es) de posts e categorias...');
  let posts = 0;
  for (const [locale, map] of Object.entries(POST_LOCALES)) {
    for (const [postId, t] of Object.entries(map)) {
      if (!(await prisma.post.findUnique({ where: { id: postId }, select: { id: true } }))) continue;
      await prisma.postTranslation.upsert({
        where: { postId_locale: { postId, locale } },
        update: {},
        create: { postId, locale, ...t },
      });
      posts++;
    }
  }
  let categories = 0;
  for (const [locale, map] of Object.entries(CATEGORY_LOCALES)) {
    for (const [categoryId, t] of Object.entries(map)) {
      if (!(await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } }))) continue;
      await prisma.categoryTranslation.upsert({
        where: { categoryId_locale: { categoryId, locale } },
        update: {},
        create: { categoryId, locale, ...t },
      });
      categories++;
    }
  }
  console.log(`  ✓ Traduções: ${posts} posts e ${categories} categorias (en, es).`);
}
