import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { FEATURE_KEYS, FeatureKey } from './features.constants';

export type FeatureFlags = Record<FeatureKey, boolean>;

@Injectable()
export class FeaturesService {
  constructor(private readonly prisma: PrismaService) {}

  /** Todas as chaves conhecidas, desligadas por padrão (sem linha no banco). */
  async findAll(): Promise<FeatureFlags> {
    const rows = await this.prisma.featureFlag.findMany({ where: { blogId: TenantContext.getTenantId() } });
    const flags = Object.fromEntries(FEATURE_KEYS.map((k) => [k, false])) as FeatureFlags;
    for (const row of rows) if ((FEATURE_KEYS as readonly string[]).includes(row.key)) flags[row.key as FeatureKey] = row.enabled;
    return flags;
  }

  async set(key: string, enabled: boolean, updatedBy?: string): Promise<FeatureFlags> {
    if (!(FEATURE_KEYS as readonly string[]).includes(key)) {
      throw new BadRequestException(`Unknown feature: ${key}. Valid: ${FEATURE_KEYS.join(', ')}`);
    }
    const blogId = TenantContext.getTenantId();
    await this.prisma.featureFlag.upsert({
      where: { blogId_key: { blogId, key } },
      update: { enabled, updatedBy },
      create: { blogId, key, enabled, updatedBy },
    });
    return this.findAll();
  }
}
