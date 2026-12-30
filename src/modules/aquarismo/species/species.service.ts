import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AquarismoPublication, Prisma, Status } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { TenantContext } from '../../tenant/tenant.context';
import { assertRange, matchesSearch, requireDefaultTranslation, slugify, visibilityWhere } from '../common/catalog.utils';
import { CreateSpeciesDto, SpeciesQueryDto, SpeciesTranslationDto, UpdateSpeciesDto } from './dto/species.dto';
import { SPECIES_INCLUDE, SpeciesWithRelations, toSpeciesView } from './species.mapper';

@Injectable()
export class SpeciesService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Ids das espécies do blog cujo nome científico, nome comum ou nome popular (qualquer idioma) contém o termo,
   * sem diferenciar acentos, caixa e hífen. Filtra em memória: o catálogo tem dezenas de espécies, e o
   * Postgres não compara arrays (`other_names`) sem caixa nem acento sem extensão.
   */
  private async searchIds(blogId: string, term: string): Promise<string[]> {
    const rows = await this.prisma.aquarismoSpecies.findMany({
      where: { blogId },
      select: { id: true, scientificName: true, translations: { select: { commonName: true, otherNames: true } } },
    });
    return rows
      .filter((r) => matchesSearch([r.scientificName, ...r.translations.flatMap((t) => [t.commonName, ...t.otherNames])], term))
      .map((r) => r.id);
  }

  /** Lista com filtros (todos opcionais e combináveis). */
  async findAll(query: SpeciesQueryDto, locale: string, canSeeUnpublished = false) {
    const blogId = TenantContext.getTenantId();
    const and: Prisma.AquarismoSpeciesWhereInput[] = [{ blogId }, visibilityWhere(canSeeUnpublished)];

    if (query.waterType) and.push({ waterType: query.waterType });
    if (query.temperature != null) and.push({ tempMinC: { lte: query.temperature }, tempMaxC: { gte: query.temperature } });
    if (query.ph != null) and.push({ phMin: { lte: query.ph }, phMax: { gte: query.ph } });
    if (query.volume != null) and.push({ minVolumeL: { lte: query.volume } });
    if (query.tankLength != null) and.push({ minTankLengthCm: { lte: query.tankLength } });
    if (query.temperament) and.push({ temperament: query.temperament });
    if (query.difficulty) and.push({ difficulty: query.difficulty });
    if (query.layer) and.push({ layers: { has: query.layer } });
    if (query.noFinNippers) and.push({ finNipper: false });
    if (query.family) and.push({ family: { slug: query.family } });
    if (query.biome) and.push({ biomes: { some: { biome: { slug: query.biome } } } });
    if (query.q?.trim()) and.push({ id: { in: await this.searchIds(blogId, query.q) } });

    const species = await this.prisma.aquarismoSpecies.findMany({
      where: { AND: and },
      include: SPECIES_INCLUDE,
      ...this.ordering(query),
    });
    return species.map((s) => toSpeciesView(s, locale, canSeeUnpublished));
  }

  /** Ordem e limite das listas de destaque; o padrão é a ordem alfabética, sem limite. */
  private ordering({ sort, limit }: SpeciesQueryDto) {
    const orderBy: Prisma.AquarismoSpeciesOrderByWithRelationInput[] = [{ scientificName: 'asc' }];
    if (sort === 'recent') orderBy.unshift({ publishedAt: { sort: 'desc', nulls: 'last' } });
    if (sort === 'views') orderBy.unshift({ views: 'desc' });
    return { orderBy, ...(limit && { take: limit }) };
  }

  /** Soma uma visita à ficha publicada. Em SQL para não mexer no `updatedAt`. */
  async incrementViews(slug: string) {
    const blogId = TenantContext.getTenantId();
    const changed = await this.prisma.$executeRaw`
      UPDATE aquarismo_species SET views = views + 1
      WHERE slug = ${slug} AND blog_id = ${blogId}::uuid AND status = 'ACTIVE' AND publication = 'PUBLISHED'`;
    if (!changed) throw new NotFoundException(`Species not found: ${slug}`);
  }

  async findBySlug(slug: string, locale: string, canSeeUnpublished = false) {
    return toSpeciesView(await this.getOne({ slug }, canSeeUnpublished), locale, canSeeUnpublished);
  }

  async findById(id: string, locale: string, canSeeUnpublished = false) {
    return toSpeciesView(await this.getOne({ id }, canSeeUnpublished), locale, canSeeUnpublished);
  }

  /** Espécies por slug, para a checagem de compatibilidade (mantém a ordem pedida; 404 se faltar alguma). */
  async findManyBySlugs(slugs: string[], canSeeUnpublished = false): Promise<SpeciesWithRelations[]> {
    const blogId = TenantContext.getTenantId();
    const found = await this.prisma.aquarismoSpecies.findMany({
      where: { blogId, slug: { in: slugs }, ...visibilityWhere(canSeeUnpublished) },
      include: SPECIES_INCLUDE,
    });
    const missing = slugs.filter((s) => !found.some((f) => f.slug === s));
    if (missing.length) throw new NotFoundException(`Species not found: ${missing.join(', ')}`);
    return slugs.map((s) => found.find((f) => f.slug === s)!);
  }

  async create(dto: CreateSpeciesDto, locale: string) {
    const blogId = TenantContext.getTenantId();
    requireDefaultTranslation(dto.translations);
    this.validateRanges(dto);
    const slug = slugify(dto.slug ?? dto.scientificName);
    await this.ensureUnique(slug, dto.scientificName);
    await this.ensureRelations(dto.familyId, dto.biomeIds);

    const { translations, biomeIds, lastReviewedAt, ...fields } = dto;
    const created = await this.prisma.aquarismoSpecies.create({
      data: {
        ...fields,
        blogId,
        slug,
        publishedAt: dto.publication === AquarismoPublication.PUBLISHED ? new Date() : undefined,
        lastReviewedAt: lastReviewedAt ? new Date(lastReviewedAt) : undefined,
        translations: { create: translations.map((t) => this.translationData(t)) },
        biomes: biomeIds?.length ? { create: biomeIds.map((biomeId) => ({ biomeId })) } : undefined,
      },
      include: SPECIES_INCLUDE,
    });
    return toSpeciesView(created, locale, true);
  }

  async update(id: string, dto: UpdateSpeciesDto, locale: string) {
    const current = await this.getOne({ id }, true);
    this.validateRanges({ ...current, ...dto });
    const slug = dto.slug ? slugify(dto.slug) : undefined;
    if (slug || dto.scientificName) await this.ensureUnique(slug ?? current.slug, dto.scientificName ?? current.scientificName, id);
    await this.ensureRelations(dto.familyId, dto.biomeIds);

    const { translations, biomeIds, lastReviewedAt, ...fields } = dto;
    const updated = await this.prisma.$transaction(async (tx) => {
      for (const t of translations ?? []) {
        await tx.aquarismoSpeciesTranslation.upsert({
          where: { speciesId_locale: { speciesId: id, locale: t.locale } },
          create: { speciesId: id, ...this.translationData(t) },
          update: this.translationData(t),
        });
      }
      if (biomeIds) {
        await tx.aquarismoSpeciesBiome.deleteMany({ where: { speciesId: id } });
        if (biomeIds.length) await tx.aquarismoSpeciesBiome.createMany({ data: biomeIds.map((biomeId) => ({ speciesId: id, biomeId })) });
      }
      return tx.aquarismoSpecies.update({
        where: { id },
        data: {
          ...fields,
          ...(slug && { slug }),
          ...(fields.publication === AquarismoPublication.PUBLISHED && !current.publishedAt && { publishedAt: new Date() }),
          ...(lastReviewedAt && { lastReviewedAt: new Date(lastReviewedAt) }),
        },
        include: SPECIES_INCLUDE,
      });
    });
    return toSpeciesView(updated, locale, true);
  }

  async updateStatus(id: string, status: Status) {
    await this.getOne({ id }, true);
    // O motivo só vale enquanto a ficha está suspensa.
    const clear = status === Status.SUSPENDED ? {} : { suspensionReason: null, suspendedAt: null };
    await this.prisma.aquarismoSpecies.update({ where: { id }, data: { status, ...clear } });
  }

  /** Tira a ficha do ar sem apagar nem mudar a situação editorial; o motivo fica guardado para quem edita. */
  async suspend(id: string, reason: string) {
    await this.getOne({ id }, true);
    await this.prisma.aquarismoSpecies.update({ where: { id }, data: { status: Status.SUSPENDED, suspensionReason: reason, suspendedAt: new Date() } });
  }

  /** Volta a ficha suspensa ao estado de antes (a situação editorial nunca mudou). */
  async reactivate(id: string) {
    await this.getOne({ id }, true);
    await this.prisma.aquarismoSpecies.update({ where: { id }, data: { status: Status.ACTIVE, suspensionReason: null, suspendedAt: null } });
  }

  async softDelete(id: string) {
    await this.updateStatus(id, Status.DELETED);
  }

  async hardDelete(id: string) {
    await this.getOne({ id }, true, true);
    await this.prisma.aquarismoSpecies.delete({ where: { id } });
  }

  private async getOne(where: { id?: string; slug?: string }, canSeeUnpublished: boolean, includeDeleted = false) {
    const blogId = TenantContext.getTenantId();
    const species = await this.prisma.aquarismoSpecies.findFirst({
      where: { ...where, blogId, ...(includeDeleted ? {} : visibilityWhere(canSeeUnpublished)) },
      include: SPECIES_INCLUDE,
    });
    if (!species) throw new NotFoundException(`Species not found: ${where.slug ?? where.id}`);
    return species;
  }

  private translationData(t: SpeciesTranslationDto) {
    return {
      locale: t.locale,
      commonName: t.commonName,
      otherNames: t.otherNames ?? [],
      region: t.region ?? null,
      description: t.description,
      careNotes: t.careNotes ?? null,
    };
  }

  private validateRanges(d: { tempMinC?: number; tempMaxC?: number; phMin?: number; phMax?: number; ghMin?: number | null; ghMax?: number | null }) {
    assertRange('temperature', d.tempMinC, d.tempMaxC);
    assertRange('pH', d.phMin, d.phMax);
    assertRange('GH', d.ghMin, d.ghMax);
  }

  private async ensureUnique(slug: string, scientificName: string, exceptId?: string) {
    const blogId = TenantContext.getTenantId();
    const conflict = await this.prisma.aquarismoSpecies.findFirst({
      where: { blogId, OR: [{ slug }, { scientificName }], ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    });
    if (conflict) throw new ConflictException(`Species already exists: ${conflict.slug}`);
  }

  /** Família e biomas precisam existir no mesmo blog. */
  private async ensureRelations(familyId?: string, biomeIds?: string[]) {
    const blogId = TenantContext.getTenantId();
    if (familyId && !(await this.prisma.aquarismoFamily.findFirst({ where: { id: familyId, blogId } }))) {
      throw new BadRequestException(`Family not found: ${familyId}`);
    }
    if (biomeIds?.length) {
      const count = await this.prisma.aquarismoBiome.count({ where: { id: { in: biomeIds }, blogId } });
      if (count !== biomeIds.length) throw new BadRequestException('One or more biomes were not found');
    }
  }
}
