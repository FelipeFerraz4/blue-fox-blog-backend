import { BadRequestException, Injectable } from '@nestjs/common';
import { randomBytes } from 'node:crypto';
import { AquarismoAssemblyEventType, AquarismoTechLevel, AquarismoWaterType } from '@prisma/client';
import { BiomesService } from '../biomes/biomes.service';
import { CompatibilityService } from '../compatibility/compatibility.service';
import { EquipmentService } from '../equipment/equipment.service';
import { EquipmentQueryDto } from '../equipment/dto/equipment.dto';
import { PlantQueryDto } from '../plants/dto/plants.dto';
import { PlantsService } from '../plants/plants.service';
import { SpeciesService } from '../species/species.service';
import { toSpeciesView } from '../species/species.mapper';
import { AssemblyInputDto } from './dto/assembly.dto';
import { AssemblyEventsService } from './assembly-events.service';
import { GotenbergClient } from './pdf/gotenberg.client';
import { renderAssemblyPdf } from './pdf/assembly-pdf.template';
import { AssemblyEquipment, AssemblyPlant, AssemblySpecies, buildReview, resolveVolume } from './assembly.rule';

/** Origem pública do site: as referências do PDF apontam para os artigos. */
const SITE_ORIGIN = process.env.SITE_ORIGIN ?? 'https://bluefoxaquarismo.space';

@Injectable()
export class AssemblyService {
  constructor(
    private readonly species: SpeciesService,
    private readonly compatibility: CompatibilityService,
    private readonly equipment: EquipmentService,
    private readonly plants: PlantsService,
    private readonly biomes: BiomesService,
    private readonly gotenberg: GotenbergClient,
    private readonly events: AssemblyEventsService,
  ) {}

  /**
   * Revisão de um projeto: carrega as espécies (só publicadas para o público; editores veem as demais, para a
   * prévia), roda a compatibilidade por pares, dimensiona os equipamentos pelo volume e monta alertas, lista de
   * compras e cronograma (`buildReview`).
   */
  async review(dto: AssemblyInputDto, locale: string, canSeeUnpublished = false) {
    const items = this.merge(dto.species);
    const slugs = [...new Set(items.map((i) => i.slug))];
    const list = await this.species.findManyBySlugs(slugs, canSeeUnpublished);
    const species = list.map((s) => toSpeciesView(s, locale, canSeeUnpublished)) as unknown as AssemblySpecies[];
    const input = { ...dto, species: items };

    // Compatibilidade: uma entrada por espécie/sexo, repetida quando há mais de um indivíduo (a regra olha o par
    // do indivíduo consigo mesmo, ex.: machos de Betta); mais de 2 não muda nada.
    const entries = items.flatMap((i) => Array<string>(Math.min(i.count, 2)).fill(i.sex ? `${i.slug}:${i.sex}` : i.slug));
    const compat = entries.length >= 2 ? await this.compatibility.check(entries, locale, canSeeUnpublished) : null;

    const volume = resolveVolume(input, species);
    const query = { volume, waterType: AquarismoWaterType.FRESH, techLevel: AquarismoTechLevel.LOW } as EquipmentQueryDto;
    const equipment = (await this.equipment.findAll(query, locale, canSeeUnpublished)) as unknown as AssemblyEquipment[];
    // Plantas só para projeto plantado: as de baixa tecnologia (sem CO₂ e luz até média) de água doce; o motor escolhe
    // entre elas as que combinam com a água dos peixes (`suggestPlants`).
    const plants = dto.planted
      ? ((await this.plants.findAll({ lowTech: true, waterType: AquarismoWaterType.FRESH } as PlantQueryDto, locale, canSeeUnpublished)) as unknown as AssemblyPlant[])
      : [];
    const biome = dto.biomeSlug ? await this.biomes.findBySlug(dto.biomeSlug, locale, canSeeUnpublished) : null;

    return buildReview({
      locale,
      input,
      species,
      compat,
      equipment,
      plants,
      biome: biome ? { slug: biome.slug, name: biome.name } : null,
    });
  }

  /**
   * Ficha técnica em PDF do projeto: a mesma revisão, no gabarito de documento técnico (`renderAssemblyPdf`),
   * convertida pelo Gotenberg. Falha do serviço de PDF vira 503 (a revisão na tela continua funcionando).
   */
  async pdf(dto: AssemblyInputDto, locale: string, canSeeUnpublished = false, now = new Date()) {
    const review = await this.review(dto, locale, canSeeUnpublished);
    const docId = `BF-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${randomBytes(2).toString('hex').toUpperCase()}`;
    const { html, footer } = renderAssemblyPdf(review, { origin: SITE_ORIGIN, now, docId });
    const buffer = await this.gotenberg.htmlToPdf(html, footer);
    // Só conta o PDF que de fato saiu (e nunca no navegador, para o número não ser inflado de fora).
    await this.events.record(AquarismoAssemblyEventType.PDF, { biomeSlug: dto.biomeSlug, speciesSlugs: dto.species.map((i) => i.slug) });
    return { buffer, filename: locale === 'pt-BR' ? `ficha-tecnica-aquario-${docId}.pdf` : `aquarium-datasheet-${docId}.pdf` };
  }

  /** Junta entradas repetidas (mesma espécie e sexo) somando as quantidades. */
  private merge(entries: AssemblyInputDto['species']) {
    const map = new Map<string, { slug: string; count: number; sex?: 'male' | 'female' }>();
    for (const e of entries) {
      const key = `${e.slug}:${e.sex ?? ''}`;
      const found = map.get(key);
      if (found) found.count += e.count;
      else map.set(key, { slug: e.slug, count: e.count, sex: e.sex });
    }
    const merged = [...map.values()];
    if (merged.some((m) => m.count > 200)) throw new BadRequestException('count must not exceed 200 per species');
    return merged;
  }
}
