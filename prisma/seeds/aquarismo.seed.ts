import {
  AquarismoBreeding,
  AquarismoDiet,
  AquarismoDifficulty,
  AquarismoEquipmentType,
  AquarismoLevel,
  AquarismoPublication,
  AquarismoSizingUnit,
  AquarismoSwimLayer,
  AquarismoTechLevel,
  AquarismoTemperament,
  AquarismoWaterType,
  PrismaClient,
} from '@prisma/client';
import { CIRCULATION_PUMP_TRANSLATIONS, MORE_EQUIPMENT } from './aquarismo-equipment.data';
import { MORE_FAMILIES, MORE_SPECIES } from './aquarismo-fish.data';
import { PLANTS } from './aquarismo-plants.data';
import { DEFAULT_BLOG_ID } from './blogs.seed';

/**
 * Catálogo do Aquarismo: fichas de exemplo para validar o modelo (fase 4 do plano).
 *
 * - Tudo entra como REVIEWED (não público): o deploy roda o seed em produção, e os números precisam
 *   da conferência de um aquarista antes de um editor mudar para PUBLISHED pela API.
 * - `update: {}`: o seed nunca altera um registro que já existe (edições feitas pela API são preservadas).
 * - Valores alinhados com os artigos publicados (tetra-fish-guide, betta-fish-7-care-tips,
 *   community-aquarium-guide). Os que não aparecem nos artigos (GH, pH do Corydoras etc.) estão
 *   marcados "conferir" no plano (plano-aquarismo/04-modelo-de-dados.md).
 */

const REVIEWED = AquarismoPublication.REVIEWED;
const REVIEWED_AT = new Date('2026-11-19T00:00:00.000Z');

const CORE_FAMILIES = [
  {
    id: 'af000001-28ab-4add-aaaa-112233445566',
    scientificName: 'Characidae',
    slug: 'characidae',
    translations: [
      { locale: 'pt-BR', name: 'Caracídeos (tetras)', description: 'Família dos tetras, formada por peixes pequenos de cardume, quase todos da América do Sul e da África.' },
      { locale: 'en', name: 'Characins (tetras)', description: 'The tetra family: small schooling fish, mostly from South America and Africa.' },
      { locale: 'es', name: 'Carácidos (tetras)', description: 'La familia de los tetras: pequeños peces de cardumen, en su mayoría de América del Sur y África.' },
    ],
  },
  {
    id: 'af000002-28ab-4add-aaaa-112233445566',
    scientificName: 'Callichthyidae',
    slug: 'callichthyidae',
    translations: [
      { locale: 'pt-BR', name: 'Calictídeos (coridoras)', description: 'Bagres de fundo com placas ósseas, como as coridoras, que vivem em grupo.' },
      { locale: 'en', name: 'Armoured catfishes (corydoras)', description: 'Bottom-dwelling catfish with bony plates, such as corydoras, that live in groups.' },
      { locale: 'es', name: 'Calíctidos (corydoras)', description: 'Peces gato de fondo con placas óseas, como las corydoras, que viven en grupo.' },
    ],
  },
  {
    id: 'af000003-28ab-4add-aaaa-112233445566',
    scientificName: 'Osphronemidae',
    slug: 'osphronemidae',
    translations: [
      { locale: 'pt-BR', name: 'Osfronemídeos (labirintídeos)', description: 'Peixes que respiram ar da superfície pelo órgão labirinto, como o Betta e os gouramis.' },
      { locale: 'en', name: 'Gouramis (labyrinth fish)', description: 'Fish that breathe surface air through the labyrinth organ, such as the betta and gouramis.' },
      { locale: 'es', name: 'Osfronémidos (laberíntidos)', description: 'Peces que respiran aire de la superficie mediante el órgano laberinto, como el betta y los guramis.' },
    ],
  },
];

const FAMILIES = [...CORE_FAMILIES, ...MORE_FAMILIES];

const BIOMES = [
  {
    id: 'ab000001-28ab-4add-aaaa-112233445566',
    slug: 'amazonia',
    imageUrl: 'assets/images/aquariums/amazon-biotope-aquarium.webp',
    tempMinC: 24,
    tempMaxC: 28,
    phMin: 5,
    phMax: 7,
    ghMin: 0,
    ghMax: 8,
    current: AquarismoLevel.LOW,
    light: AquarismoLevel.MEDIUM,
    techLevel: AquarismoTechLevel.LOW,
    translations: [
      {
        locale: 'pt-BR',
        name: 'Amazônia',
        region: 'Bacia amazônica, América do Sul',
        description: 'Rios e igarapés (pequenos cursos d’água da floresta, estreitos e rasos) de água mole e levemente ácida, com folhas e galhos no fundo e luz filtrada pela copa das árvores. Nos rios de água preta, como o Negro, a água fica cor de chá por causa dos taninos que as folhas liberam e costuma ser mais ácida; nos de água branca, como o Solimões, ela é barrenta e menos ácida.',
        substrate: 'Areia fina e clara, coberta por uma camada de folhas secas. Nos rios de água preta, o fundo é pobre em nutrientes e quase tudo o que há sobre ele vem da mata: folhas, frutos e galhos que caem, afundam e se decompõem aos poucos, liberando taninos. No aquário, use areia fina e deixe folhas secas por cima. As de amendoeira-da-praia (catappa, árvore de origem asiática), de carvalho e de faia não são da Amazônia, mas soltam taninos parecidos e são fáceis de achar; troque uma parte delas a cada poucas semanas.',
        hardscape: 'Troncos caídos, galhos finos e raízes. Na época das cheias a água invade a floresta (o igapó, como se chama a mata alagada dos rios de água preta) e as árvores ficam com o tronco e as raízes dentro d’água por meses; seringueiras-barrigudas, matamatás e palmeiras como o jauari estão entre as que aguentam esse alagamento. Nas florestas amazônicas, as raízes variam: há as raízes-escora, que saem do tronco e se abrem como pernas, as sapopemas, que formam abas largas como tábuas na base do tronco, e as raízes finas, que formam um emaranhado onde os peixes se escondem. No aquário, troncos e raízes ramificadas escurecem a água e criam esses esconderijos; deixe-os de molho antes de usar, para soltarem o excesso de tinta e afundarem.',
        plants: 'Poucas plantas submersas, porque a água escura e pobre em nutrientes deixa passar pouca luz. A cobertura vem da superfície: aguapé, salvínia e o sapo-d’água (Limnobium) formam um tapete flutuante que faz sombra e protege os peixes. Nas margens rasas e de água mais clara crescem plantas de folha larga presas ao fundo, como as espadas amazônicas (Echinodorus), que são as mais usadas nos aquários desse bioma.',
      },
      {
        locale: 'en',
        name: 'Amazon',
        region: 'Amazon basin, South America',
        description: 'Soft, slightly acidic rivers and streams with leaves and branches on the bottom and light filtered by the forest canopy. In blackwater rivers, such as the Negro, the water is tea-colored because of the tannins the leaves release, and it is usually more acidic; in whitewater rivers, such as the Solimões, it is muddy and less acidic.',
        substrate: 'Fine, light sand covered with a layer of dry leaves. In blackwater rivers, the bottom is poor in nutrients and almost everything on it comes from the forest: leaves, fruits and branches that fall, sink and slowly break down, releasing tannins. In the aquarium, use fine sand and leave dry leaves on top. Indian almond (catappa, a tree of Asian origin), oak and beech leaves are not from the Amazon, but they release similar tannins and are easy to find; replace some of them every few weeks.',
        hardscape: 'Fallen trunks, thin branches and roots. In the flood season the water invades the forest (the igapó, as the flooded forest of blackwater rivers is called) and the trees stand with their trunks and roots underwater for months; rubber trees (Hevea), matamatá (Eschweilera) and palms such as the jauari are among those that survive the flooding. In Amazonian forests, the roots vary: there are stilt roots, which leave the trunk and spread like legs, buttress roots, which form wide board-like flanges at the base of the trunk, and fine roots, which form a tangle where fish hide. In the aquarium, driftwood and branching roots darken the water and create those hiding places; soak them before use so they release excess tannins and sink.',
        plants: 'Few submerged plants, because dark, nutrient-poor water lets little light through. The cover comes from the surface: water hyacinth, Salvinia and Amazon frogbit (Limnobium) form a floating carpet that shades and protects the fish. In the shallow, clearer margins, broad-leaved plants rooted in the bottom grow, such as Amazon swords (Echinodorus), the most used in aquariums of this biome.',
      },
      {
        locale: 'es',
        name: 'Amazonía',
        region: 'Cuenca amazónica, América del Sur',
        description: 'Ríos y arroyos de agua blanda y ligeramente ácida, con hojas y ramas en el fondo y luz filtrada por el dosel de la selva. En los ríos de agua negra, como el Negro, el agua tiene color de té por los taninos que sueltan las hojas y suele ser más ácida; en los de agua blanca, como el Solimões, es barrosa y menos ácida.',
        substrate: 'Arena fina y clara, cubierta por una capa de hojas secas. En los ríos de agua negra, el fondo es pobre en nutrientes y casi todo lo que hay sobre él viene de la selva: hojas, frutos y ramas que caen, se hunden y se descomponen poco a poco, liberando taninos. En el acuario, usa arena fina y deja hojas secas encima. Las de almendro de la India (catappa, árbol de origen asiático), de roble y de haya no son de la Amazonía, pero sueltan taninos parecidos y son fáciles de conseguir; renueva una parte cada pocas semanas.',
        hardscape: 'Troncos caídos, ramas finas y raíces. En la época de crecida el agua invade la selva (el igapó, como se llama a la selva inundada de los ríos de agua negra) y los árboles quedan con el tronco y las raíces bajo el agua durante meses; las siringas (Hevea), los matamatás (Eschweilera) y palmeras como el jauarí están entre los que soportan esa inundación. En las selvas amazónicas, las raíces varían: hay raíces zancudas, que salen del tronco y se abren como patas, raíces tabulares, que forman aletas anchas como tablas en la base del tronco, y raíces finas, que forman una maraña donde se esconden los peces. En el acuario, los troncos y las raíces ramificadas oscurecen el agua y crean esos escondites; déjalos en remojo antes de usarlos para que suelten el exceso de tinte y se hundan.',
        plants: 'Pocas plantas sumergidas, porque el agua oscura y pobre en nutrientes deja pasar poca luz. La cobertura viene de la superficie: jacinto de agua, salvinia y limnobio (Limnobium) forman una alfombra flotante que da sombra y protege a los peces. En las orillas poco profundas y de agua más clara crecen plantas de hoja ancha ancladas al fondo, como las espadas amazónicas (Echinodorus), las más usadas en los acuarios de este bioma.',
      },
    ],
  },
  {
    id: 'ab000002-28ab-4add-aaaa-112233445566',
    slug: 'sudeste-asiatico',
    imageUrl: 'assets/images/aquariums/southeast-asia-biotope-aquarium.webp',
    tempMinC: 24,
    tempMaxC: 30,
    phMin: 6,
    phMax: 7.5,
    ghMin: 2,
    ghMax: 12,
    current: AquarismoLevel.LOW,
    light: AquarismoLevel.MEDIUM,
    techLevel: AquarismoTechLevel.LOW,
    translations: [
      {
        locale: 'pt-BR',
        name: 'Sudeste Asiático',
        region: 'Tailândia, Camboja, Laos e Vietnã',
        description: 'Arrozais, pântanos e canais rasos de água parada e quente, com muita vegetação. No verão a água esquenta e perde oxigênio, e por isso muitos peixes dali, como o Betta e os gouramis, respiram ar da superfície por um órgão chamado labirinto. Na estação das chuvas, rios e arrozais se encontram e os peixes se espalham pelos campos alagados.',
        substrate: 'Fundo escuro e lodoso, de lama macia e rica em matéria orgânica de folhas e raízes em decomposição. Nos arrozais o fundo é argila e lama, com pouca correnteza para revolvê-lo. No aquário, use areia fina escura ou cascalho fino; para as plantas de raiz, como as criptocorines, vale uma camada de substrato nutritivo por baixo.',
        hardscape: 'Galhos finos e folhas. Nos canais e pântanos se acumulam galhos de árvores de beira d’água, folhas caídas e, nos arrozais, talos e palha do cultivo. No aquário, galhos finos e retorcidos funcionam bem, assim como folhas secas de amendoeira-da-praia (catappa, árvore de origem asiática e hoje comum em costas tropicais do mundo todo), que soltam taninos e deixam a água levemente âmbar.',
        plants: 'Vegetação densa, em camadas. Na superfície há plantas flutuantes, como a samambaia-d’água (Ceratopteris), e sob elas o Betta costuma prender seu ninho de bolhas. No meio da coluna d’água crescem plantas de haste e, no fundo, as criptocorines (Cryptocoryne) cobrem o chão e a vallisneria cresce alta, como uma cortina. Quanto mais fechada a vegetação, mais esconderijos e menos estresse para os peixes.',
      },
      {
        locale: 'en',
        name: 'Southeast Asia',
        region: 'Thailand, Cambodia, Laos and Vietnam',
        description: 'Rice paddies, swamps and shallow canals with warm, still water and plenty of vegetation. In summer the water heats up and loses oxygen, which is why many fish there, such as the betta and the gouramis, breathe surface air through an organ called the labyrinth. In the rainy season, rivers and paddies meet and the fish spread over the flooded fields.',
        substrate: 'A dark, muddy bottom of soft silt rich in organic matter from decaying leaves and roots. In rice paddies the bottom is clay and mud, with little current to stir it up. In the aquarium, use fine dark sand or fine gravel; for rooted plants, such as cryptocorynes, a layer of nutritive substrate underneath helps.',
        hardscape: 'Thin branches and leaves. Canals and swamps collect branches from waterside trees, fallen leaves and, in rice paddies, stalks and straw from the crop. In the aquarium, thin, twisted branches work well, as do dried leaves of Indian almond (catappa, a tree of Asian origin now common on tropical coasts worldwide), which release tannins and give the water a slight amber tint.',
        plants: 'Dense, layered vegetation. On the surface there are floating plants, such as water sprite (Ceratopteris), and under them the betta often anchors its bubble nest. In the middle of the water column grow stem plants and, on the bottom, cryptocorynes (Cryptocoryne) cover the floor and vallisneria grows tall, like a curtain. The denser the vegetation, the more hiding places and the less stress for the fish.',
      },
      {
        locale: 'es',
        name: 'Sudeste Asiático',
        region: 'Tailandia, Camboya, Laos y Vietnam',
        description: 'Arrozales, pantanos y canales poco profundos de agua cálida y tranquila, con abundante vegetación. En verano el agua se calienta y pierde oxígeno, y por eso muchos peces de allí, como el betta y los guramis, respiran aire de la superficie con un órgano llamado laberinto. En la estación de lluvias, ríos y arrozales se unen y los peces se dispersan por los campos inundados.',
        substrate: 'Fondo oscuro y fangoso, de lodo blando y rico en materia orgánica de hojas y raíces en descomposición. En los arrozales el fondo es arcilla y barro, con poca corriente que lo remueva. En el acuario, usa arena fina oscura o grava fina; para las plantas de raíz, como las criptocorinas, conviene una capa de sustrato nutritivo debajo.',
        hardscape: 'Ramas finas y hojas. En los canales y pantanos se acumulan ramas de árboles de la orilla, hojas caídas y, en los arrozales, tallos y paja del cultivo. En el acuario funcionan bien las ramas finas y retorcidas, y también las hojas secas de almendro de la India (catappa, árbol de origen asiático y hoy común en costas tropicales de todo el mundo), que sueltan taninos y dan al agua un leve tono ámbar.',
        plants: 'Vegetación densa y en capas. En la superficie hay plantas flotantes, como el helecho de agua (Ceratopteris), y bajo ellas el betta suele sujetar su nido de burbujas. En el medio de la columna de agua crecen plantas de tallo y, en el fondo, las criptocorinas (Cryptocoryne) cubren el suelo y la vallisneria crece alta, como una cortina. Cuanto más cerrada la vegetación, más escondites y menos estrés para los peces.',
      },
    ],
  },
  {
    id: 'ab000003-28ab-4add-aaaa-112233445566',
    slug: 'lagos-africanos',
    imageUrl: 'assets/images/aquariums/african-lakes-rockscape-cichlids.webp',
    tempMinC: 24,
    tempMaxC: 28,
    phMin: 7.7,
    phMax: 8.6,
    ghMin: 10,
    ghMax: 20,
    khMin: 6,
    khMax: 10,
    current: AquarismoLevel.MEDIUM,
    light: AquarismoLevel.MEDIUM,
    techLevel: AquarismoTechLevel.LOW,
    translations: [
      {
        locale: 'pt-BR',
        name: 'Lagos africanos',
        region: 'Lagos Malawi e Tanganica, Vale do Rift africano',
        description: 'Água alcalina, rica em minerais e muito estável, com margens rochosas, cavernas e fundo de areia clara. Os lagos Malawi e Tanganica são enormes e muito antigos, e a água quase não muda ao longo do ano. Neles vivem centenas de espécies de ciclídeos que não existem em nenhum outro lugar: no Malawi, os mbuna, peixes coloridos e territorialistas que vivem entre as rochas; no Tanganica, espécies que moram na areia e em conchas vazias de caracol. Os parâmetros de referência deste bioma seguem o Lago Malawi; o Tanganica é ainda mais alcalino (pH em torno de 8,6 a 9,2 e KH de 12 a 18), então confira a espécie antes de montar o aquário.',
        substrate: 'Areia clara, de preferência de aragonita ou coral triturado. Os lagos são alcalinos, com muitos minerais dissolvidos que mantêm o pH alto e estável. No aquário, a aragonita libera cálcio e carbonatos aos poucos e ajuda a manter o pH e a dureza altos e estáveis. Muitos ciclídeos escavam o tempo todo, então prefira uma camada de areia que não seja muito fina. Para as espécies do Tanganica que vivem em conchas, espalhe conchas vazias de caracol sobre a areia.',
        hardscape: 'Pilhas de rochas estáveis, formando cavernas, fendas e arcos. É nesses abrigos que cada macho defende seu território e que as fêmeas se escondem. No aquário, rochas calcárias também ajudam a manter o pH alto, e rochas inertes, como a ardósia, funcionam bem; o mais importante é a estabilidade. Apoie as rochas direto no vidro do fundo, antes de colocar a areia, porque peixes que escavam podem derrubar pilhas apoiadas só na areia.',
        plants: 'Poucas e resistentes. A água alcalina e mineralizada do aquário e os peixes que escavam e arrancam plantas deixam quase tudo de fora. Anubias e samambaia-java funcionam bem presas às rochas, e não plantadas no chão, onde seriam desenterradas; a vallisneria também cresce bem em água dura.',
      },
      {
        locale: 'en',
        name: 'African lakes',
        region: 'Lakes Malawi and Tanganyika, African Rift Valley',
        description: 'Alkaline, mineral-rich and very stable water, with rocky shores, caves and a bottom of light sand. Lakes Malawi and Tanganyika are huge and very old, and the water barely changes through the year. Hundreds of cichlid species live there that exist nowhere else: in Malawi, the mbuna, colorful, territorial fish that live among the rocks; in Tanganyika, species that live in the sand and in empty snail shells. The reference parameters for this biome follow Lake Malawi; Tanganyika is even more alkaline (pH around 8.6 to 9.2 and KH of 12 to 18), so check the species before setting up the tank.',
        substrate: 'Light sand, preferably aragonite or crushed coral. The lakes are alkaline, with many dissolved minerals that keep the pH high and stable. In the aquarium, aragonite slowly releases calcium and carbonates and helps keep pH and hardness high and stable. Many cichlids dig all the time, so prefer a layer of sand that is not too fine. For the Tanganyika species that live in shells, scatter empty snail shells over the sand.',
        hardscape: 'Piles of stable rocks forming caves, crevices and arches. These shelters are where each male defends his territory and where the females hide. In the aquarium, limestone rocks also help keep the pH high, and inert rocks, such as slate, work well; the most important thing is stability. Rest the rocks directly on the bottom glass, before adding the sand, because digging fish can topple piles resting only on sand.',
        plants: 'Few and tough. Alkaline, mineral-rich aquarium water and fish that dig and uproot plants rule out almost everything. Anubias and Java fern work well attached to the rocks, rather than planted in the bottom, where they would be dug up; vallisneria also grows well in hard water.',
      },
      {
        locale: 'es',
        name: 'Lagos africanos',
        region: 'Lagos Malaui y Tanganica, Valle del Rift africano',
        description: 'Agua alcalina, rica en minerales y muy estable, con orillas rocosas, cuevas y fondo de arena clara. Los lagos Malaui y Tanganica son enormes y muy antiguos, y el agua casi no cambia a lo largo del año. En ellos viven cientos de especies de cíclidos que no existen en ningún otro lugar: en Malaui, los mbuna, peces coloridos y territoriales que viven entre las rocas; en Tanganica, especies que habitan en la arena y en conchas vacías de caracol. Los parámetros de referencia de este bioma siguen al lago Malaui; el Tanganica es aún más alcalino (pH de alrededor de 8,6 a 9,2 y KH de 12 a 18), así que comprueba la especie antes de montar el acuario.',
        substrate: 'Arena clara, preferiblemente de aragonita o coral triturado. Los lagos son alcalinos, con muchos minerales disueltos que mantienen el pH alto y estable. En el acuario, la aragonita libera calcio y carbonatos poco a poco y ayuda a mantener el pH y la dureza altos y estables. Muchos cíclidos excavan todo el tiempo, así que prefiere una capa de arena que no sea demasiado fina. Para las especies de Tanganica que viven en conchas, reparte conchas vacías de caracol sobre la arena.',
        hardscape: 'Pilas de rocas estables que forman cuevas, grietas y arcos. En esos refugios cada macho defiende su territorio y las hembras se esconden. En el acuario, las rocas calcáreas también ayudan a mantener el pH alto, y las rocas inertes, como la pizarra, funcionan bien; lo más importante es la estabilidad. Apoya las rocas directamente en el vidrio del fondo, antes de poner la arena, porque los peces que excavan pueden derribar pilas apoyadas solo en la arena.',
        plants: 'Pocas y resistentes. El agua alcalina y mineralizada del acuario y los peces que excavan y arrancan plantas dejan fuera casi todo. Las anubias y el helecho de Java funcionan bien sujetos a las rocas, y no plantados en el fondo, donde los desenterrarían; la vallisneria también crece bien en agua dura.',
      },
    ],
  },
];

const CORE_SPECIES = [
  {
    id: 'a5000001-28ab-4add-aaaa-112233445566',
    slug: 'paracheirodon-innesi',
    scientificName: 'Paracheirodon innesi',
    familyId: CORE_FAMILIES[0].id,
    biomeIds: [BIOMES[0].id],
    waterType: AquarismoWaterType.FRESH,
    adultSizeCm: 4,
    minVolumeL: 60,
    minTankLengthCm: 60,
    minGroupSize: 6,
    tempMinC: 20,
    tempMaxC: 26,
    phMin: 5.5,
    phMax: 7,
    ghMin: 1,
    ghMax: 10,
    temperament: AquarismoTemperament.PEACEFUL,
    layers: [AquarismoSwimLayer.MIDDLE],
    activity: AquarismoLevel.MEDIUM,
    difficulty: AquarismoDifficulty.INTERMEDIATE,
    diet: AquarismoDiet.OMNIVORE,
    needsPlants: true,
    needsHiding: true,
    breeding: AquarismoBreeding.HARD,
    imageUrl: 'assets/images/fish/paracheirodon-innesi.webp',
    sources: ['https://www.seriouslyfish.com/species/paracheirodon-innesi/', 'https://www.fishbase.se/summary/Paracheirodon-innesi.html'],
    translations: [
      {
        locale: 'pt-BR',
        commonName: 'Tetra-neon',
        otherNames: ['Neon'],
        region: 'Afluentes dos rios Solimões, Purus e Negro (Amazônia)',
        description:
          'Pequeno peixe de cardume da família dos tetras (caracídeos), com a faixa azul brilhante e a parte de trás vermelha. É pacífico, mas sensível a mudanças nos parâmetros da água, por isso só deve ir para um aquário já ciclado e estável. Vive melhor em grupos de pelo menos 6 a 10 peixes, em aquários compridos, plantados e com luz não muito forte.',
        careNotes: 'Faça trocas parciais de água pequenas e regulares, com água tratada na mesma temperatura do aquário, e evite correções bruscas de pH. Em grupo pequeno fica tímido e perde a cor.',
      },
      {
        locale: 'en',
        commonName: 'Neon tetra',
        otherNames: ['Neon'],
        region: 'Tributaries of the Solimões, Purus and Negro rivers (Amazon)',
        description:
          'A small schooling fish from the tetra family (characins), with a bright blue stripe and a red rear half. It is peaceful but sensitive to changes in water parameters, so it should only go into a cycled, stable tank. It does best in groups of at least 6 to 10 fish, in long, planted tanks with moderate light.',
        careNotes: 'Do small, regular partial water changes with conditioned water at the same temperature as the tank, and avoid sudden pH corrections. In small groups it becomes shy and loses its color.',
      },
      {
        locale: 'es',
        commonName: 'Tetra neón',
        otherNames: ['Neón'],
        region: 'Afluentes de los ríos Solimões, Purús y Negro (Amazonía)',
        description:
          'Pequeño pez de cardumen de la familia de los tetras (carácidos), con una franja azul brillante y la mitad trasera roja. Es pacífico, pero sensible a los cambios en los parámetros del agua, por lo que solo debe ir a un acuario ya ciclado y estable. Vive mejor en grupos de al menos 6 a 10 peces, en acuarios largos, plantados y con luz moderada.',
        careNotes: 'Haz cambios parciales de agua pequeños y regulares, con agua acondicionada a la misma temperatura del acuario, y evita correcciones bruscas de pH. En grupos pequeños se vuelve tímido y pierde color.',
      },
    ],
  },
  {
    id: 'a5000002-28ab-4add-aaaa-112233445566',
    slug: 'corydoras-aeneus',
    scientificName: 'Corydoras aeneus',
    imageUrl: 'assets/images/fish/corydoras-aeneus.webp',
    familyId: CORE_FAMILIES[1].id,
    biomeIds: [BIOMES[0].id],
    waterType: AquarismoWaterType.FRESH,
    adultSizeCm: 7,
    minVolumeL: 60,
    minTankLengthCm: 60,
    minGroupSize: 6,
    tempMinC: 22,
    tempMaxC: 26,
    phMin: 6,
    phMax: 7.5,
    ghMin: 2,
    ghMax: 12,
    temperament: AquarismoTemperament.PEACEFUL,
    layers: [AquarismoSwimLayer.BOTTOM],
    activity: AquarismoLevel.MEDIUM,
    difficulty: AquarismoDifficulty.BEGINNER,
    diet: AquarismoDiet.OMNIVORE,
    needsHiding: true,
    breeding: AquarismoBreeding.MODERATE,
    sources: ['https://www.seriouslyfish.com/species/corydoras-aeneus/', 'https://www.fishbase.se/summary/Corydoras-aeneus.html'],
    translations: [
      {
        locale: 'pt-BR',
        commonName: 'Coridora-bronze',
        otherNames: ['Corydoras aeneus', 'Osteogaster aenea', 'Coridora'],
        region: 'Ampla distribuição na América do Sul, incluindo a bacia amazônica',
        description:
          'Pequeno bagre de fundo do grupo das coridoras (família dos calictídeos), de cor bronze esverdeada, pacífico e sociável. Como os outros bagres, tem barbilhões (os "bigodes" ao redor da boca), que usa para procurar comida revirando o substrato o dia todo, e o corpo coberto por placas ósseas, como uma armadura. De vez em quando sobe rápido à superfície para engolir ar, o que é normal para a espécie. É uma das coridoras mais resistentes e mais criadas em cativeiro, e também existe uma variedade albina.',
        careNotes: 'Mantenha um grupo de 6 ou mais, porque é em grupo que a coridora se sente segura e passa o dia ativa, à vista. Ela não é "faxineira" e não vive de restos, então dê comida própria que afunde, como pastilhas de fundo, e confira se a comida chega até ela antes que os outros peixes comam tudo. Use areia fina ou cascalho liso e aspire o fundo nas trocas de água, porque cascalho áspero e sujeira acumulada ferem os barbilhões. Ao pegá-la com rede, cuidado com os espinhos das nadadeiras, que se prendem na malha.',
      },
      {
        locale: 'en',
        commonName: 'Bronze corydoras',
        otherNames: ['Corydoras aeneus', 'Osteogaster aenea', 'Cory'],
        region: 'Widespread in South America, including the Amazon basin',
        description:
          'A small bottom-dwelling catfish from the corydoras group (armoured catfish family), greenish bronze in color, peaceful and social. Like other catfish it has barbels (the "whiskers" around its mouth), which it uses to search for food by sifting the substrate all day, and its body is covered in bony plates, like armour. Now and then it darts to the surface to gulp air, which is normal for the species. It is one of the hardiest and most widely bred corydoras, and there is also an albino variety.',
        careNotes: 'Keep a group of 6 or more, because in a group it feels safe and stays active and in view. It is not a "cleaner" and does not live on leftovers, so give it its own sinking food, such as bottom wafers, and check that the food reaches it before the other fish eat everything. Use fine sand or smooth gravel and vacuum the bottom during water changes, because rough gravel and built-up dirt damage the barbels. When catching it with a net, watch out for the fin spines, which get caught in the mesh.',
      },
      {
        locale: 'es',
        commonName: 'Corydora bronce',
        otherNames: ['Corydoras aeneus', 'Osteogaster aenea', 'Corydora'],
        region: 'Amplia distribución en América del Sur, incluida la cuenca amazónica',
        description:
          'Pequeño pez gato de fondo del grupo de las corydoras (familia de los calíctidos), de color bronce verdoso, pacífico y sociable. Como los demás peces gato, tiene barbillas (los "bigotes" alrededor de la boca), que usa para buscar comida removiendo el sustrato todo el día, y el cuerpo cubierto de placas óseas, como una armadura. De vez en cuando sube rápido a la superficie para tragar aire, algo normal en la especie. Es una de las corydoras más resistentes y más criadas en cautividad, y también existe una variedad albina.',
        careNotes: 'Mantén un grupo de 6 o más, porque en grupo la corydora se siente segura y pasa el día activa y a la vista. No es un "limpiador" ni vive de restos, así que dale alimento propio que se hunda, como pastillas de fondo, y comprueba que le llegue antes de que los demás peces se lo coman todo. Usa arena fina o grava lisa y sifona el fondo en los cambios de agua, porque la grava áspera y la suciedad acumulada dañan las barbillas. Al atraparla con una red, cuidado con las espinas de las aletas, que se enganchan en la malla.',
      },
    ],
  },
  {
    id: 'a5000003-28ab-4add-aaaa-112233445566',
    slug: 'betta-splendens',
    scientificName: 'Betta splendens',
    familyId: CORE_FAMILIES[2].id,
    biomeIds: [BIOMES[1].id],
    waterType: AquarismoWaterType.FRESH,
    adultSizeCm: 6,
    minVolumeL: 15,
    minTankLengthCm: 30,
    minGroupSize: 1,
    tempMinC: 24,
    tempMaxC: 28,
    phMin: 6,
    phMax: 7.5,
    ghMin: 2,
    ghMax: 12,
    // Fêmeas convivem com outros peixes (e em grupo) com atenção; machos são agressivos.
    temperament: AquarismoTemperament.SEMI_AGGRESSIVE,
    maleTemperament: AquarismoTemperament.AGGRESSIVE,
    longFinned: true,
    territorial: true,
    conspecificAggression: true,
    layers: [AquarismoSwimLayer.SURFACE, AquarismoSwimLayer.MIDDLE],
    activity: AquarismoLevel.LOW,
    difficulty: AquarismoDifficulty.BEGINNER,
    diet: AquarismoDiet.CARNIVORE,
    needsPlants: true,
    needsHiding: true,
    jumps: true,
    breeding: AquarismoBreeding.MODERATE,
    suitableForBreedingSale: true,
    imageUrl: 'assets/images/fish/betta-fish.webp',
    sources: ['https://www.seriouslyfish.com/species/betta-splendens/', 'https://www.fishbase.se/summary/Betta-splendens.html'],
    translations: [
      {
        locale: 'pt-BR',
        commonName: 'Betta',
        otherNames: ['Peixe-de-briga', 'Betta splendens'],
        region: 'Arrozais e pântanos do Sudeste Asiático',
        description:
          'Peixe de nadadeiras longas que, além das brânquias, respira o ar da superfície por meio de um órgão especial chamado labirinto. O macho é agressivo. Ele briga com outros machos, persegue a fêmea e não deve dividir o aquário com outros peixes. As fêmeas podem conviver com peixes pacíficos e em grupo de 5 ou mais, com atenção. Precisa de água aquecida (26 a 28 °C é o ideal), tampa no aquário e corrente fraca.',
        careNotes: 'Não use "beteiras" de 1 a 2 litros, onde a água suja e esfria rápido. O ponto de partida é um aquário de 15 a 20 litros, com aquecedor e filtro de corrente fraca, porque as nadadeiras longas o tornam um nadador fraco. Abaixo de 40 litros, mantenha-o sozinho.',
      },
      {
        locale: 'en',
        commonName: 'Betta',
        otherNames: ['Siamese fighting fish', 'Betta splendens'],
        region: 'Rice paddies and swamps of Southeast Asia',
        description:
          'A long-finned fish that, besides its gills, breathes air at the surface through a special organ called the labyrinth. The male is aggressive: it fights other males, chases females and should not share the tank with other fish. Females can live with peaceful fish and in groups of 5 or more, with care. It needs heated water (26 to 28 °C is ideal), a lid and a gentle current.',
        careNotes: 'Do not use 1 to 2 liter bowls, where the water gets dirty and cold quickly. The starting point is a 15 to 20 liter tank with a heater and a gentle filter, because its long fins make it a weak swimmer. Below 40 liters, keep it alone.',
      },
      {
        locale: 'es',
        commonName: 'Betta',
        otherNames: ['Pez luchador de Siam', 'Betta splendens'],
        region: 'Arrozales y pantanos del Sudeste Asiático',
        description:
          'Pez de aletas largas que, además de las branquias, respira el aire de la superficie gracias a un órgano especial llamado laberinto. El macho es agresivo: pelea con otros machos, persigue a las hembras y no debe compartir el acuario con otros peces. Las hembras pueden convivir con peces pacíficos y en grupo de 5 o más, con precaución. Necesita agua calentada (26 a 28 °C es lo ideal), tapa y corriente suave.',
        careNotes: 'No uses "betteras" de 1 a 2 litros, donde el agua se ensucia y se enfría rápido. El punto de partida es un acuario de 15 a 20 litros, con calentador y filtro de corriente suave, porque sus aletas largas lo hacen un nadador débil. Por debajo de 40 litros, mantenlo solo.',
      },
    ],
  },
];

const SPECIES = [...CORE_SPECIES, ...MORE_SPECIES];

const EQUIPMENT = [
  {
    id: 'ae000002-28ab-4add-aaaa-112233445566',
    slug: 'aquecedor',
    imageUrl: 'assets/images/equipment/aquecedor.webp',
    type: AquarismoEquipmentType.HEATER,
    waterTypes: [AquarismoWaterType.FRESH, AquarismoWaterType.SALT],
    sizingUnit: AquarismoSizingUnit.WATTS_PER_LITER,
    sizingMin: 0.5,
    sizingMax: 1,
    guideSlug: 'aquarium-heater-guide',
    translations: [
      {
        locale: 'pt-BR',
        name: 'Aquecedor com termostato',
        description: 'Mantém a temperatura estável, essencial para peixes tropicais.',
        sizingNote: 'De 0,5 a 1 W por litro; em ambientes frios, fique perto de 1 W/L.',
        howItWorks: [
          'O aquecedor tem uma resistência elétrica dentro de um tubo de vidro e um termostato, que liga e desliga a resistência para manter a temperatura que você escolheu. A maioria dos peixes tropicais vive bem entre 24 e 28 °C, e a água de uma casa pode esfriar bem mais que isso à noite ou no inverno.',
          'A função dele é manter a temperatura estável, e não deixar a água quente. O que machuca os peixes é a variação brusca.',
        ].join('\n'),
        types: [
          'Aquecedor submerso com termostato regulável: o mais comum. Fica dentro d’água e você escolhe a temperatura num botão ou no visor.',
          'Aquecedor de termostato fixo: já vem ajustado, geralmente perto de 25 °C. É mais simples e barato, mas não permite ajuste.',
          'Aquecedor com controlador externo: o sensor fica na água e o controle fora dela. É mais preciso e permite programar a temperatura.',
          'Faixa de potência: os modelos comuns vão de 25 W a 300 W. Em aquários grandes, em vez de um aquecedor enorme, é mais seguro usar dois menores, cada um com metade da potência.',
        ].join('\n'),
        howToUse: [
          'Calcule a potência: de 0,5 a 1 W por litro. Um aquário de 100 litros pede de 50 a 100 W; em casas frias, fique perto de 1 W por litro.',
          'Instale-o submerso, perto da saída do filtro, onde a água circula e espalha o calor, e longe do substrato e das plantas que possam tocá-lo.',
          'Depois de colocar na água, espere de 15 a 30 minutos antes de ligar na tomada, para o vidro se acostumar com a temperatura e não trincar.',
          'Ajuste o termostato para a temperatura desejada, por exemplo 26 °C, e confira com um termômetro separado, porque o botão do aquecedor costuma errar alguns graus.',
          'Observe o termômetro nos primeiros dias para ver se a temperatura se mantém.',
          'Antes de limpar o aquário ou trocar a água, desligue da tomada e espere esfriar. Fora d’água, ligado, o aquecedor pode quebrar.',
        ].join('\n'),
      },
      {
        locale: 'en',
        name: 'Heater with thermostat',
        description: 'Keeps the temperature stable, which tropical fish need.',
        sizingNote: '0.5 to 1 W per liter; in cold rooms, stay close to 1 W/L.',
        howItWorks: [
          'The heater has an electric element inside a glass tube and a thermostat that switches the element on and off to hold the temperature you chose. Most tropical fish do well between 24 and 28 °C, and the water in a home can get much colder than that at night or in winter.',
          'Its job is to keep the temperature steady, not to make the water hot. What hurts fish is a sudden swing.',
        ].join('\n'),
        types: [
          'Submersible heater with an adjustable thermostat: the most common. It sits in the water and you choose the temperature with a dial or a display.',
          'Fixed-thermostat heater: comes preset, usually near 25 °C. It is simpler and cheaper, but cannot be adjusted.',
          'Heater with an external controller: the sensor sits in the water and the control outside. It is more precise and lets you program the temperature.',
          'Power range: common models run from 25 W to 300 W. In large tanks, instead of one huge heater, it is safer to use two smaller ones, each with half the power.',
        ].join('\n'),
        howToUse: [
          'Work out the power: 0.5 to 1 W per liter. A 100-liter tank needs 50 to 100 W; in cold homes, stay near 1 W per liter.',
          'Install it fully submerged, near the filter outlet where the water circulates and spreads the heat, and away from the substrate and from plants that could touch it.',
          'After placing it in the water, wait 15 to 30 minutes before plugging it in, so the glass gets used to the temperature and does not crack.',
          'Set the thermostat to the temperature you want, for example 26 °C, and check with a separate thermometer, because the heater dial is often off by a few degrees.',
          'Watch the thermometer for the first few days to see whether the temperature holds.',
          'Before cleaning the tank or changing water, unplug it and let it cool. Out of the water and switched on, the heater can break.',
        ].join('\n'),
      },
      {
        locale: 'es',
        name: 'Calentador con termostato',
        description: 'Mantiene la temperatura estable, esencial para los peces tropicales.',
        sizingNote: 'De 0,5 a 1 W por litro; en ambientes fríos, acércate a 1 W/L.',
        howItWorks: [
          'El calentador tiene una resistencia eléctrica dentro de un tubo de vidrio y un termostato que enciende y apaga la resistencia para mantener la temperatura que elegiste. La mayoría de los peces tropicales vive bien entre 24 y 28 °C, y el agua de una casa puede enfriarse mucho más que eso de noche o en invierno.',
          'Su función es mantener la temperatura estable, no calentar el agua de más. Lo que daña a los peces es el cambio brusco.',
        ].join('\n'),
        types: [
          'Calentador sumergible con termostato regulable: el más común. Va dentro del agua y eliges la temperatura con una perilla o en la pantalla.',
          'Calentador de termostato fijo: viene ajustado, generalmente cerca de 25 °C. Es más sencillo y barato, pero no permite ajuste.',
          'Calentador con controlador externo: el sensor va en el agua y el control fuera de ella. Es más preciso y permite programar la temperatura.',
          'Rango de potencia: los modelos comunes van de 25 W a 300 W. En acuarios grandes, en lugar de un calentador enorme, es más seguro usar dos más pequeños, cada uno con la mitad de la potencia.',
        ].join('\n'),
        howToUse: [
          'Calcula la potencia: de 0,5 a 1 W por litro. Un acuario de 100 litros pide de 50 a 100 W; en casas frías, quédate cerca de 1 W por litro.',
          'Instálalo sumergido, cerca de la salida del filtro, donde el agua circula y reparte el calor, y lejos del sustrato y de las plantas que puedan tocarlo.',
          'Después de ponerlo en el agua, espera de 15 a 30 minutos antes de enchufarlo, para que el vidrio se acostumbre a la temperatura y no se agriete.',
          'Ajusta el termostato a la temperatura deseada, por ejemplo 26 °C, y comprueba con un termómetro aparte, porque la perilla del calentador suele fallar algunos grados.',
          'Observa el termómetro los primeros días para ver si la temperatura se mantiene.',
          'Antes de limpiar el acuario o cambiar el agua, desenchúfalo y espera a que se enfríe. Fuera del agua y encendido, el calentador puede romperse.',
        ].join('\n'),
      },
    ],
  },
  {
    id: 'ae000003-28ab-4add-aaaa-112233445566',
    slug: 'iluminacao',
    imageUrl: 'assets/images/equipment/iluminacao.webp',
    type: AquarismoEquipmentType.LIGHTING,
    waterTypes: [AquarismoWaterType.FRESH],
    sizingUnit: AquarismoSizingUnit.WATTS_PER_LITER,
    sizingMin: 0.25,
    sizingMax: 0.5,
    guideSlug: 'aquarium-lighting-guide',
    translations: [
      {
        locale: 'pt-BR',
        name: 'Iluminação',
        description: 'Luminária de LED para as plantas e para ver os peixes. Em aquário low tech, 6 a 8 horas por dia.',
        sizingNote: 'Referência para LED em aquário low tech é de 0,25 a 0,5 W por litro. A potência real varia com o modelo, a altura do aquário e as plantas; confira o fluxo luminoso do fabricante (cerca de 20 a 40 lúmens por litro para plantas de luz baixa a média).',
        howItWorks: [
          'A luminária ilumina o aquário para você ver os peixes e também é a energia das plantas: com luz elas fazem fotossíntese, crescem e competem com as algas pelos nutrientes. Hoje quase tudo é LED, que gasta pouco e esquenta pouco.',
          'Mais luz não é melhor. Luz demais, ou ligada por muitas horas, é a principal causa de algas.',
        ].join('\n'),
        types: [
          'Luminária de LED de encaixe: apoia-se nas bordas do aquário. É a mais comum e a mais fácil de instalar.',
          'Luminária de LED suspensa: fica pendurada sobre o aquário. Distribui a luz de forma mais uniforme e é frequente em aquários plantados.',
          'Barra ou tubo de LED: simples e barato, bom para aquários pequenos e de iniciantes.',
          'Faixas de referência: a potência vai de uns 5 W, em luminárias pequenas, a 100 W ou mais, nas grandes. A cor da luz é medida em kelvin (K): de 6.000 a 7.000 K é um branco frio, que realça as plantas; perto de 4.000 K é um branco mais quente e amarelado.',
        ].join('\n'),
        howToUse: [
          'Escolha uma luminária do comprimento do aquário, ou um pouco menor, para a luz se espalhar por igual.',
          'Em aquário low tech, comece com 6 a 8 horas de luz por dia.',
          'Ligue-a num timer (tomada programável), sempre no mesmo horário. Os peixes e as plantas se acostumam à rotina.',
          'Se aparecerem algas, reduza uma hora de luz ou a intensidade antes de qualquer outra medida.',
          'Evite o sol direto sobre o aquário, que soma luz e calor e favorece algas.',
        ].join('\n'),
      },
      {
        locale: 'en',
        name: 'Lighting',
        description: 'An LED light for the plants and to see the fish. In a low-tech tank, 6 to 8 hours a day.',
        sizingNote: 'Rule of thumb for LED in a low-tech tank: 0.25 to 0.5 W per liter. Real output varies with the model, tank height and plants; check the manufacturer’s luminous flux (roughly 20 to 40 lumens per liter for low to medium light plants).',
        howItWorks: [
          'The light lets you see the fish and is also the plants’ energy: with light they photosynthesize, grow and compete with algae for nutrients. Today almost everything is LED, which uses little power and gives off little heat.',
          'More light is not better. Too much light, or light left on for too many hours, is the main cause of algae.',
        ].join('\n'),
        types: [
          'Clip-on or rim-mounted LED light: rests on the tank edges. It is the most common and the easiest to install.',
          'Hanging LED light: hangs over the tank. It spreads light more evenly and is frequent in planted tanks.',
          'LED bar or tube: simple and cheap, good for small tanks and beginners.',
          'Reference ranges: power goes from about 5 W in small lights to 100 W or more in large ones. Light color is measured in kelvin (K): 6,000 to 7,000 K is a cool white that makes plants stand out; near 4,000 K is a warmer, yellowish white.',
        ].join('\n'),
        howToUse: [
          'Choose a light the length of the tank, or slightly shorter, so the light spreads evenly.',
          'In a low tech tank, start with 6 to 8 hours of light a day.',
          'Plug it into a timer (programmable outlet), always on the same schedule. Fish and plants get used to the routine.',
          'If algae appear, cut an hour of light or the intensity before any other measure.',
          'Avoid direct sun on the tank, which adds light and heat and favors algae.',
        ].join('\n'),
      },
      {
        locale: 'es',
        name: 'Iluminación',
        description: 'Pantalla LED para las plantas y para ver los peces. En un acuario low tech, de 6 a 8 horas al día.',
        sizingNote: 'Referencia para LED en acuario low tech: de 0,25 a 0,5 W por litro. La potencia real varía según el modelo, la altura del acuario y las plantas; revisa el flujo luminoso del fabricante (unos 20 a 40 lúmenes por litro para plantas de luz baja a media).',
        howItWorks: [
          'La luminaria ilumina el acuario para que veas los peces y también es la energía de las plantas: con luz hacen fotosíntesis, crecen y compiten con las algas por los nutrientes. Hoy casi todo es LED, que gasta poco y calienta poco.',
          'Más luz no es mejor. Demasiada luz, o encendida durante muchas horas, es la principal causa de algas.',
        ].join('\n'),
        types: [
          'Luminaria LED de encaje: se apoya en los bordes del acuario. Es la más común y la más fácil de instalar.',
          'Luminaria LED colgante: queda colgada sobre el acuario. Reparte la luz de forma más uniforme y es frecuente en acuarios plantados.',
          'Barra o tubo LED: sencillo y barato, bueno para acuarios pequeños y para principiantes.',
          'Rangos de referencia: la potencia va desde unos 5 W, en luminarias pequeñas, hasta 100 W o más en las grandes. El color de la luz se mide en kelvin (K): de 6.000 a 7.000 K es un blanco frío, que realza las plantas; cerca de 4.000 K es un blanco más cálido y amarillento.',
        ].join('\n'),
        howToUse: [
          'Elige una luminaria del largo del acuario, o un poco menor, para que la luz se reparta por igual.',
          'En un acuario low tech, empieza con 6 a 8 horas de luz al día.',
          'Conéctala a un temporizador (enchufe programable), siempre en el mismo horario. Los peces y las plantas se acostumbran a la rutina.',
          'Si aparecen algas, reduce una hora de luz o la intensidad antes de cualquier otra medida.',
          'Evita el sol directo sobre el acuario, que suma luz y calor y favorece las algas.',
        ].join('\n'),
      },
    ],
  },
  {
    id: 'ae000004-28ab-4add-aaaa-112233445566',
    slug: 'kit-de-testes',
    imageUrl: 'assets/images/equipment/kit-de-testes.webp',
    type: AquarismoEquipmentType.TEST_KIT,
    waterTypes: [AquarismoWaterType.FRESH],
    guideSlug: 'water-test-kits-conditioners-guide',
    translations: [
      {
        locale: 'pt-BR',
        name: 'Kit de testes',
        description: 'Testes de amônia, nitrito, nitrato e pH para acompanhar a ciclagem e a qualidade da água.',
        sizingNote: 'Não depende do volume do aquário: um kit serve para qualquer tamanho. Escolha pelo que ele mede (amônia, nitrito, nitrato e pH) e pelo número de testes por embalagem. Teste todo dia durante a ciclagem e depois uma vez por semana.',
        howItWorks: [
          'O kit mede o que não dá para ver na água. O aquário pode parecer limpo e estar com amônia ou nitrito, que são tóxicos para os peixes. Os testes mostram como está a ciclagem (a transformação de amônia em nitrito e depois em nitrato) e se a água está estável.',
          'Cada teste usa um reagente que muda a cor da água, e você compara o resultado com uma tabela de cores.',
        ].join('\n'),
        types: [
          'Teste de gotas (líquido): o mais confiável e o mais usado. Você pinga o reagente num tubo com água e compara a cor.',
          'Fitas (tiras): rápidas e baratas, mas menos precisas. Servem para uma olhada rápida.',
          'Medidores eletrônicos (como o de pH): dão um número direto, mas precisam de calibração.',
          'Valores de referência: amônia e nitrito devem ficar em 0 mg/L; o nitrato deve ficar abaixo de 40 mg/L; o pH ideal depende da espécie, e a maioria dos peixes de aquário vive bem entre 6 e 8.',
        ].join('\n'),
        howToUse: [
          'Colete a água do meio do aquário, longe da saída do filtro, num tubo limpo enxaguado com a própria água do aquário.',
          'Siga o número de gotas e o tempo de espera que o fabricante indica. Em geral são uns 5 minutos, e alguns reagentes precisam ser agitados antes.',
          'Compare a cor com a tabela sob luz branca e contra um fundo branco.',
          'Anote o valor e a data. Acompanhar a tendência diz mais do que um teste isolado.',
          'Na ciclagem, teste a cada 1 ou 2 dias; num aquário estável, uma vez por semana ou a cada troca de água.',
          'Se a amônia ou o nitrito aparecerem num aquário já ciclado, faça uma troca parcial de água e procure a causa.',
        ].join('\n'),
      },
      {
        locale: 'en',
        name: 'Test kit',
        description: 'Ammonia, nitrite, nitrate and pH tests to follow cycling and water quality.',
        sizingNote: 'It does not depend on the tank volume: one kit works for any size. Choose it by what it measures (ammonia, nitrite, nitrate and pH) and by the number of tests per pack. Test daily during cycling and then once a week.',
        howItWorks: [
          'The kit measures what you cannot see in the water. A tank can look clean and still have ammonia or nitrite, which are toxic to fish. The tests show how the cycle is going (the conversion of ammonia into nitrite and then nitrate) and whether the water is stable.',
          'Each test uses a reagent that changes the color of the water, and you compare the result with a color chart.',
        ].join('\n'),
        types: [
          'Drop test (liquid): the most reliable and most used. You drip the reagent into a tube of water and compare the color.',
          'Strips: quick and cheap, but less precise. Good for a quick look.',
          'Electronic meters (such as for pH): give a number directly, but need calibration.',
          'Reference values: ammonia and nitrite should be at 0 mg/L; nitrate should stay below 40 mg/L; the ideal pH depends on the species, and most aquarium fish do well between 6 and 8.',
        ].join('\n'),
        howToUse: [
          'Collect water from the middle of the tank, away from the filter outlet, in a clean tube rinsed with tank water.',
          'Follow the number of drops and the waiting time the maker gives. It is usually about 5 minutes, and some reagents need shaking first.',
          'Compare the color with the chart under white light and against a white background.',
          'Write down the value and the date. Following the trend says more than a single test.',
          'During the cycle, test every 1 or 2 days; in a stable tank, once a week or at each water change.',
          'If ammonia or nitrite show up in a tank that is already cycled, do a partial water change and look for the cause.',
        ].join('\n'),
      },
      {
        locale: 'es',
        name: 'Kit de pruebas',
        description: 'Pruebas de amoníaco, nitrito, nitrato y pH para seguir el ciclado y la calidad del agua.',
        sizingNote: 'No depende del volumen del acuario: un kit sirve para cualquier tamaño. Elígelo por lo que mide (amoníaco, nitrito, nitrato y pH) y por el número de pruebas por envase. Prueba a diario durante el ciclado y después una vez por semana.',
        howItWorks: [
          'El kit mide lo que no se ve en el agua. El acuario puede parecer limpio y tener amoníaco o nitrito, que son tóxicos para los peces. Las pruebas muestran cómo va el ciclado (la transformación de amoníaco en nitrito y luego en nitrato) y si el agua es estable.',
          'Cada prueba usa un reactivo que cambia el color del agua, y comparas el resultado con una tabla de colores.',
        ].join('\n'),
        types: [
          'Prueba de gotas (líquida): la más fiable y la más usada. Echas el reactivo en un tubo con agua y comparas el color.',
          'Tiras: rápidas y baratas, pero menos precisas. Sirven para un vistazo rápido.',
          'Medidores electrónicos (como el de pH): dan un número directo, pero necesitan calibración.',
          'Valores de referencia: el amoníaco y el nitrito deben estar en 0 mg/L; el nitrato debe quedar por debajo de 40 mg/L; el pH ideal depende de la especie, y la mayoría de los peces de acuario vive bien entre 6 y 8.',
        ].join('\n'),
        howToUse: [
          'Toma agua del medio del acuario, lejos de la salida del filtro, en un tubo limpio enjuagado con agua del propio acuario.',
          'Sigue el número de gotas y el tiempo de espera que indica el fabricante. Suelen ser unos 5 minutos, y algunos reactivos hay que agitarlos antes.',
          'Compara el color con la tabla bajo luz blanca y contra un fondo blanco.',
          'Anota el valor y la fecha. Seguir la tendencia dice más que una prueba aislada.',
          'En el ciclado, prueba cada 1 o 2 días; en un acuario estable, una vez por semana o en cada cambio de agua.',
          'Si aparecen amoníaco o nitrito en un acuario ya ciclado, haz un cambio parcial de agua y busca la causa.',
        ].join('\n'),
      },
    ],
  },
  {
    id: 'ae000005-28ab-4add-aaaa-112233445566',
    slug: 'bomba-de-circulacao',
    imageUrl: 'assets/images/equipment/bomba-de-circulacao.webp',
    type: AquarismoEquipmentType.PUMP,
    waterTypes: [AquarismoWaterType.FRESH, AquarismoWaterType.SALT],
    sizingUnit: AquarismoSizingUnit.TURNOVER_PER_HOUR,
    sizingMin: 5,
    sizingMax: 10,
    guideSlug: 'aquarium-pumps-aeration-guide',
    translations: CIRCULATION_PUMP_TRANSLATIONS,
  },
  {
    id: 'ae000008-28ab-4add-aaaa-112233445566',
    slug: 'movel-de-suporte',
    imageUrl: 'assets/images/equipment/movel-de-suporte.webp',
    type: AquarismoEquipmentType.FURNITURE,
    waterTypes: [AquarismoWaterType.FRESH, AquarismoWaterType.SALT],
    sizingUnit: AquarismoSizingUnit.KG_PER_LITER,
    sizingMin: 1.3,
    sizingMax: 1.5,
    guideSlug: 'aquarium-stand-location-guide',
    translations: [
      {
        locale: 'pt-BR',
        name: 'Móvel de suporte e local do aquário',
        description: 'Móvel, nivelado e firme, que sustenta o aquário cheio. O local define luz, ruído, tomadas e segurança do piso.',
        sizingNote: 'Peso total do aquário montado (água, vidro, substrato e decoração) é de 1,3 a 1,5 kg por litro. O móvel e o piso precisam suportar esse valor com folga.',
        howItWorks: [
          'O móvel sustenta um aquário cheio, que pesa muito mais do que parece: 100 litros de água pesam 100 kg, e com vidro, substrato e decoração o conjunto passa de 130 kg. O móvel precisa aguentar esse peso por anos e distribuí-lo por igual, e o piso também precisa suportar.',
          'O local escolhido define a luz que o aquário recebe, o barulho, o acesso às tomadas e o risco de acidentes.',
        ].join('\n'),
        types: [
          'Móvel próprio para aquário: de madeira ou MDF reforçado, feito para o peso e com espaço embaixo para filtro e acessórios. É a opção mais usada.',
          'Suporte de aço (estrutura metálica): comum em aquários grandes, resistente e com pouca interferência no visual.',
          'Móvel comum (cômoda ou rack de TV): não recomendado, porque não foi projetado para esse peso contínuo.',
          'Pesos de referência, com 1,3 a 1,5 kg por litro: um aquário de 60 litros pesa cerca de 80 a 90 kg; de 100 litros, de 130 a 150 kg; de 200 litros, de 260 a 300 kg.',
        ].join('\n'),
        howToUse: [
          'Calcule o peso: o volume em litros multiplicado por 1,3 a 1,5 kg. Confira se o móvel e o piso suportam esse valor com folga.',
          'Escolha o local: longe de sol direto, que favorece algas, e de portas e passagens, onde o aquário pode ser batido. Fique perto de uma tomada, para não depender de extensão no chão.',
          'Em aquários grandes, prefira o térreo ou uma parede estrutural, e consulte um profissional se o piso for de madeira ou de laje fina.',
          'Nivele o móvel com um nível de bolha, em todas as direções, usando calços se precisar. Um móvel torto sobrecarrega o vidro.',
          'Se o fabricante do aquário recomendar, ponha uma placa fina de isopor ou uma manta entre o vidro e o móvel, para distribuir melhor o peso.',
          'Encha o aquário aos poucos e confira o nível e se o móvel não cede. Deixe os cabos com uma curva para baixo antes da tomada, para que a água que escorra por eles não chegue ao plugue.',
        ].join('\n'),
      },
      {
        locale: 'en',
        name: 'Stand and tank location',
        description: 'A firm, level stand that holds the full tank. The location decides light, noise, sockets and floor safety.',
        sizingNote: 'Total weight of the set-up tank (water, glass, substrate and decoration): 1.3 to 1.5 kg per liter. The stand and the floor must carry that with room to spare.',
        howItWorks: [
          'The stand holds a full tank, which weighs much more than it looks: 100 liters of water weigh 100 kg, and with glass, substrate and decoration the whole is over 130 kg. The stand has to carry this weight for years and spread it evenly, and the floor has to hold it too.',
          'The location you choose sets how much light the tank gets, the noise, the access to outlets and the risk of accidents.',
        ].join('\n'),
        types: [
          'Purpose-made aquarium stand: wood or reinforced MDF, built for the weight and with space underneath for the filter and accessories. The most used option.',
          'Steel stand (metal frame): common for large tanks, strong and with little effect on the look.',
          'Ordinary furniture (dresser or TV unit): not recommended, because it was not designed for this constant weight.',
          'Reference weights, at 1.3 to 1.5 kg per liter: a 60-liter tank weighs about 80 to 90 kg; 100 liters, 130 to 150 kg; 200 liters, 260 to 300 kg.',
        ].join('\n'),
        howToUse: [
          'Work out the weight: the volume in liters times 1.3 to 1.5 kg. Check that the stand and the floor hold that value with room to spare.',
          'Choose the spot: away from direct sun, which favors algae, and from doors and walkways, where the tank can be bumped. Stay near an outlet, so you do not depend on an extension cord on the floor.',
          'For large tanks, prefer the ground floor or a load-bearing wall, and consult a professional if the floor is wood or thin slab.',
          'Level the stand with a spirit level, in all directions, using shims if needed. A crooked stand overloads the glass.',
          'If the tank maker recommends it, put a thin foam board or mat between the glass and the stand, to spread the weight better.',
          'Fill the tank gradually and check the level and that the stand does not give. Leave cables with a downward loop before the outlet, so water running down them does not reach the plug.',
        ].join('\n'),
      },
      {
        locale: 'es',
        name: 'Mueble de soporte y ubicación del acuario',
        description: 'Mueble nivelado y firme que sostiene el acuario lleno. La ubicación define la luz, el ruido, los enchufes y la seguridad del suelo.',
        sizingNote: 'El peso total del acuario montado (agua, vidrio, sustrato y decoración) es de 1,3 a 1,5 kg por litro. El mueble y el suelo deben soportarlo con margen.',
        howItWorks: [
          'El mueble sostiene un acuario lleno, que pesa mucho más de lo que parece: 100 litros de agua pesan 100 kg, y con vidrio, sustrato y decoración el conjunto pasa de 130 kg. El mueble tiene que aguantar ese peso durante años y repartirlo por igual, y el suelo también tiene que soportarlo.',
          'El lugar elegido define la luz que recibe el acuario, el ruido, el acceso a los enchufes y el riesgo de accidentes.',
        ].join('\n'),
        types: [
          'Mueble propio para acuario: de madera o MDF reforzado, hecho para el peso y con espacio debajo para el filtro y los accesorios. Es la opción más usada.',
          'Soporte de acero (estructura metálica): común en acuarios grandes, resistente y con poca interferencia en el aspecto.',
          'Mueble común (cómoda o mueble de TV): no recomendado, porque no fue diseñado para ese peso continuo.',
          'Pesos de referencia, con 1,3 a 1,5 kg por litro: un acuario de 60 litros pesa unos 80 a 90 kg; de 100 litros, de 130 a 150 kg; de 200 litros, de 260 a 300 kg.',
        ].join('\n'),
        howToUse: [
          'Calcula el peso: el volumen en litros multiplicado por 1,3 a 1,5 kg. Comprueba que el mueble y el suelo soporten ese valor con margen.',
          'Elige el lugar: lejos del sol directo, que favorece las algas, y de puertas y pasillos, donde pueden golpear el acuario. Quédate cerca de un enchufe, para no depender de un alargador en el suelo.',
          'En acuarios grandes, prefiere la planta baja o una pared estructural, y consulta a un profesional si el suelo es de madera o de losa delgada.',
          'Nivela el mueble con un nivel de burbuja, en todas las direcciones, usando calzos si hace falta. Un mueble torcido sobrecarga el vidrio.',
          'Si el fabricante del acuario lo recomienda, pon una placa fina de poliestireno o una manta entre el vidrio y el mueble, para repartir mejor el peso.',
          'Llena el acuario poco a poco y comprueba el nivel y que el mueble no ceda. Deja los cables con una curva hacia abajo antes del enchufe, para que el agua que resbale por ellos no llegue a la clavija.',
        ].join('\n'),
      },
    ],
  },
  ...MORE_EQUIPMENT,
];

export async function seedAquarismo(prisma: PrismaClient) {
  console.log('  → Populando catálogo do Aquarismo (famílias, biomas, espécies, plantas, equipamentos)...');
  const blogId = DEFAULT_BLOG_ID;

  for (const { translations, ...f } of FAMILIES) {
    await prisma.aquarismoFamily.upsert({
      where: { id: f.id },
      update: {},
      create: { ...f, blogId, translations: { create: translations } },
    });
    for (const t of translations) {
      await prisma.aquarismoFamilyTranslation.upsert({
        where: { familyId_locale: { familyId: f.id, locale: t.locale } },
        update: {},
        create: { familyId: f.id, ...t },
      });
    }
  }

  for (const { translations, ...b } of BIOMES) {
    await prisma.aquarismoBiome.upsert({
      where: { id: b.id },
      update: {},
      create: { ...b, blogId, publication: REVIEWED, translations: { create: translations } },
    });
    for (const t of translations) {
      await prisma.aquarismoBiomeTranslation.upsert({
        where: { biomeId_locale: { biomeId: b.id, locale: t.locale } },
        update: {},
        create: { biomeId: b.id, ...t },
      });
    }
  }

  for (const { translations, biomeIds, ...s } of SPECIES) {
    await prisma.aquarismoSpecies.upsert({
      where: { id: s.id },
      update: {},
      create: {
        ...s,
        blogId,
        publication: REVIEWED,
        lastReviewedAt: REVIEWED_AT,
        translations: { create: translations },
        biomes: { create: biomeIds.map((biomeId) => ({ biomeId })) },
      },
    });
    for (const t of translations) {
      await prisma.aquarismoSpeciesTranslation.upsert({
        where: { speciesId_locale: { speciesId: s.id, locale: t.locale } },
        update: {},
        create: { speciesId: s.id, ...t },
      });
    }
  }

  for (const { translations, ...p } of PLANTS) {
    await prisma.aquarismoPlant.upsert({
      where: { id: p.id },
      update: {},
      create: { ...p, blogId, publication: REVIEWED, lastReviewedAt: REVIEWED_AT, translations: { create: translations } },
    });
    for (const t of translations) {
      await prisma.aquarismoPlantTranslation.upsert({
        where: { plantId_locale: { plantId: p.id, locale: t.locale } },
        update: {},
        create: { plantId: p.id, ...t },
      });
    }
  }

  for (const { translations, ...e } of EQUIPMENT) {
    await prisma.aquarismoEquipment.upsert({
      where: { id: e.id },
      update: {},
      create: { ...e, blogId, publication: REVIEWED, translations: { create: translations } },
    });
    for (const t of translations) {
      await prisma.aquarismoEquipmentTranslation.upsert({
        where: { equipmentId_locale: { equipmentId: e.id, locale: t.locale } },
        update: {},
        create: { equipmentId: e.id, ...t },
      });
    }
  }

  console.log(`  ✓ Aquarismo: ${FAMILIES.length} famílias, ${BIOMES.length} biomas, ${SPECIES.length} espécies, ${PLANTS.length} plantas, ${EQUIPMENT.length} equipamentos.`);
}
