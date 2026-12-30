import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AquarismoCo2Need, AquarismoLevel, AquarismoPublication, Prisma, Status } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { TenantContext } from '../../tenant/tenant.context';
import { assertRange, matchesSearch, requireDefaultTranslation, slugify, visibilityWhere } from '../common/catalog.utils';
import { CreatePlantDto, PlantQueryDto, PlantTranslationDto, UpdatePlantDto } from './dto/plants.dto';
import { PLANT_INCLUDE, toPlantView } from './plants.mapper';

@Injectable()
export class PlantsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Ids das plantas cujo nome científico, comum ou popular (qualquer idioma) contém o termo (sem acento, caixa e hífen). */
  private async searchIds(blogId: string, term: string): Promise<string[]> {
    const rows = await this.prisma.aquarismoPlant.findMany({
      where: { blogId },
      select: { id: true, scientificName: true, translations: { select: { commonName: true, otherNames: true } } },
    });
    return rows
      .filter((r) => matchesSearch([r.scientificName, ...r.translations.flatMap((t) => [t.commonName, ...t.otherNames])], term))
      .map((r) => r.id);
  }

  /** Lista com filtros (todos opcionais e combináveis). */
  async findAll(query: PlantQueryDto, locale: string, canSeeUnpublished = false) {
    const blogId = TenantContext.getTenantId();
    const and: Prisma.AquarismoPlantWhereInput[] = [{ blogId }, visibilityWhere(canSeeUnpublished)];

    if (query.waterType) and.push({ waterType: query.waterType });
    if (query.temperature != null) and.push({ tempMinC: { lte: query.temperature }, tempMaxC: { gte: query.temperature } });
    if (query.ph != null) and.push({ phMin: { lte: query.ph }, phMax: { gte: query.ph } });
    if (query.difficulty) and.push({ difficulty: query.difficulty });
    if (query.growthForm) and.push({ growthForm: query.growthForm });
    if (query.placement) and.push({ placement: query.placement });
    if (query.light) and.push({ light: { in: this.lightsUpTo(query.light) } });
    if (query.lowTech) and.push({ co2: AquarismoCo2Need.NOT_NEEDED, light: { in: this.lightsUpTo(AquarismoLevel.MEDIUM) } });
    if (query.q?.trim()) and.push({ id: { in: await this.searchIds(blogId, query.q) } });

    const plants = await this.prisma.aquarismoPlant.findMany({
      where: { AND: and },
      include: PLANT_INCLUDE,
      ...this.ordering(query),
    });
    return plants.map((p) => toPlantView(p, locale));
  }

  private lightsUpTo(level: AquarismoLevel): AquarismoLevel[] {
    const order = [AquarismoLevel.LOW, AquarismoLevel.MEDIUM, AquarismoLevel.HIGH];
    return order.slice(0, order.indexOf(level) + 1);
  }

  /** Ordem e limite das listas de destaque; o padrão é a ordem alfabética do nome científico, sem limite. */
  private ordering({ sort, limit }: PlantQueryDto) {
    const orderBy: Prisma.AquarismoPlantOrderByWithRelationInput[] = [{ scientificName: 'asc' }];
    if (sort === 'recent') orderBy.unshift({ publishedAt: { sort: 'desc', nulls: 'last' } });
    if (sort === 'views') orderBy.unshift({ views: 'desc' });
    return { orderBy, ...(limit && { take: limit }) };
  }

  /** Soma uma visita à ficha publicada. Em SQL para não mexer no `updatedAt`. */
  async incrementViews(slug: string) {
    const blogId = TenantContext.getTenantId();
    const changed = await this.prisma.$executeRaw`
      UPDATE aquarismo_plants SET views = views + 1
      WHERE slug = ${slug} AND blog_id = ${blogId}::uuid AND status = 'ACTIVE' AND publication = 'PUBLISHED'`;
    if (!changed) throw new NotFoundException(`Plant not found: ${slug}`);
  }

  async findBySlug(slug: string, locale: string, canSeeUnpublished = false) {
    return toPlantView(await this.getOne({ slug }, canSeeUnpublished), locale);
  }

  async findById(id: string, locale: string, canSeeUnpublished = false) {
    return toPlantView(await this.getOne({ id }, canSeeUnpublished), locale);
  }

  async create(dto: CreatePlantDto, locale: string) {
    const blogId = TenantContext.getTenantId();
    requireDefaultTranslation(dto.translations);
    this.validateRanges(dto);
    const slug = slugify(dto.slug ?? dto.scientificName);
    await this.ensureUnique(slug, dto.scientificName);

    const { translations, lastReviewedAt, ...fields } = dto;
    const created = await this.prisma.aquarismoPlant.create({
      data: {
        ...fields,
        blogId,
        slug,
        publishedAt: dto.publication === AquarismoPublication.PUBLISHED ? new Date() : undefined,
        lastReviewedAt: lastReviewedAt ? new Date(lastReviewedAt) : undefined,
        translations: { create: translations.map((t) => this.translationData(t)) },
      },
      include: PLANT_INCLUDE,
    });
    return toPlantView(created, locale);
  }

  async update(id: string, dto: UpdatePlantDto, locale: string) {
    const current = await this.getOne({ id }, true);
    this.validateRanges({ ...current, ...dto });
    const slug = dto.slug ? slugify(dto.slug) : undefined;
    if (slug || dto.scientificName) await this.ensureUnique(slug ?? current.slug, dto.scientificName ?? current.scientificName, id);

    const { translations, lastReviewedAt, ...fields } = dto;
    const updated = await this.prisma.$transaction(async (tx) => {
      for (const t of translations ?? []) {
        await tx.aquarismoPlantTranslation.upsert({
          where: { plantId_locale: { plantId: id, locale: t.locale } },
          create: { plantId: id, ...this.translationData(t) },
          update: this.translationData(t),
        });
      }
      return tx.aquarismoPlant.update({
        where: { id },
        data: {
          ...fields,
          ...(slug && { slug }),
          ...(fields.publication === AquarismoPublication.PUBLISHED && !current.publishedAt && { publishedAt: new Date() }),
          ...(lastReviewedAt && { lastReviewedAt: new Date(lastReviewedAt) }),
        },
        include: PLANT_INCLUDE,
      });
    });
    return toPlantView(updated, locale);
  }

  async updateStatus(id: string, status: Status) {
    await this.getOne({ id }, true);
    // O motivo só vale enquanto a ficha está suspensa.
    const clear = status === Status.SUSPENDED ? {} : { suspensionReason: null, suspendedAt: null };
    await this.prisma.aquarismoPlant.update({ where: { id }, data: { status, ...clear } });
  }

  /** Tira a ficha do ar sem apagar nem mudar a situação editorial; o motivo fica guardado para quem edita. */
  async suspend(id: string, reason: string) {
    await this.getOne({ id }, true);
    await this.prisma.aquarismoPlant.update({ where: { id }, data: { status: Status.SUSPENDED, suspensionReason: reason, suspendedAt: new Date() } });
  }

  /** Volta a ficha suspensa ao estado de antes (a situação editorial nunca mudou). */
  async reactivate(id: string) {
    await this.getOne({ id }, true);
    await this.prisma.aquarismoPlant.update({ where: { id }, data: { status: Status.ACTIVE, suspensionReason: null, suspendedAt: null } });
  }

  async softDelete(id: string) {
    await this.updateStatus(id, Status.DELETED);
  }

  async hardDelete(id: string) {
    await this.getOne({ id }, true, true);
    await this.prisma.aquarismoPlant.delete({ where: { id } });
  }

  private async getOne(where: { id?: string; slug?: string }, canSeeUnpublished: boolean, includeDeleted = false) {
    const blogId = TenantContext.getTenantId();
    const plant = await this.prisma.aquarismoPlant.findFirst({
      where: { ...where, blogId, ...(includeDeleted ? {} : visibilityWhere(canSeeUnpublished)) },
      include: PLANT_INCLUDE,
    });
    if (!plant) throw new NotFoundException(`Plant not found: ${where.slug ?? where.id}`);
    return plant;
  }

  private translationData(t: PlantTranslationDto) {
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
    const conflict = await this.prisma.aquarismoPlant.findFirst({
      where: { blogId, OR: [{ slug }, { scientificName }], ...(exceptId ? { NOT: { id: exceptId } } : {}) },
    });
    if (conflict) throw new ConflictException(`Plant already exists: ${conflict.slug}`);
  }
}
