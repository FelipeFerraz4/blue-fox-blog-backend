import { Injectable, Logger } from '@nestjs/common';
import { AquarismoAssemblyEventType } from '@prisma/client';
import { PrismaService } from '../../../prisma/prisma.service';
import { TenantContext } from '../../tenant/tenant.context';

export interface AssemblyEventData {
  biomeSlug?: string | null;
  speciesSlugs?: string[];
}

/**
 * Registra os eventos da ferramenta para as métricas do painel. Sem dados pessoais. Só guarda biomas e espécies
 * que existem no catálogo (slug desconhecido não polui os rankings) e nunca derruba o fluxo do leitor: falha ao
 * gravar vira log, não erro.
 */
@Injectable()
export class AssemblyEventsService {
  private readonly logger = new Logger(AssemblyEventsService.name);

  constructor(private readonly prisma: PrismaService) {}

  async record(type: AquarismoAssemblyEventType, data: AssemblyEventData = {}): Promise<void> {
    try {
      const blogId = TenantContext.getTenantId();
      const wanted = [...new Set(data.speciesSlugs ?? [])];
      const [species, biome] = await Promise.all([
        wanted.length ? this.prisma.aquarismoSpecies.findMany({ where: { blogId, slug: { in: wanted } }, select: { slug: true } }) : [],
        data.biomeSlug ? this.prisma.aquarismoBiome.findFirst({ where: { blogId, slug: data.biomeSlug }, select: { slug: true } }) : null,
      ]);
      await this.prisma.aquarismoAssemblyEvent.create({
        data: { blogId, type, biomeSlug: biome?.slug ?? null, speciesSlugs: species.map((s) => s.slug) },
      });
    } catch (error) {
      this.logger.warn(`Could not record the ${type} event: ${(error as Error).message}`);
    }
  }
}
