import { Prisma } from '@prisma/client';
import { pickTranslation } from '../common/locale';

/** Relações carregadas em toda leitura de planta. */
export const PLANT_INCLUDE = { translations: true } satisfies Prisma.AquarismoPlantInclude;

export type PlantWithRelations = Prisma.AquarismoPlantGetPayload<{ include: typeof PLANT_INCLUDE }>;

/** Achata a planta para a resposta da API: textos no idioma pedido (com fallback para pt-BR). */
export function toPlantView(plant: PlantWithRelations, locale: string) {
  const { translations, blogId: _blogId, ...fields } = plant;
  const t = pickTranslation(translations, locale);
  return {
    ...fields,
    locale: t?.locale ?? locale,
    commonName: t?.commonName ?? plant.scientificName,
    otherNames: t?.otherNames ?? [],
    region: t?.region ?? null,
    description: t?.description ?? '',
    careNotes: t?.careNotes ?? null,
  };
}

export type PlantView = ReturnType<typeof toPlantView>;
