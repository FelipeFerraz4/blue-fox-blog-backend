import { PrismaService } from '../../prisma/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { BUILDER_PERIOD_DAYS, DashboardService } from './dashboard.service';

describe('DashboardService: "Build your aquarium" metrics', () => {
  const group = (rows: { type: string; n: number }[]) => rows.map((r) => ({ type: r.type, _count: { _all: r.n } }));
  const prisma = {
    category: { findMany: jest.fn().mockResolvedValue([]) },
    post: { groupBy: jest.fn().mockResolvedValue([]), findMany: jest.fn().mockResolvedValue([]) },
    aquarismoSpecies: { groupBy: jest.fn().mockResolvedValue([]), findMany: jest.fn().mockResolvedValue([]) },
    aquarismoFamily: { findMany: jest.fn().mockResolvedValue([]) },
    aquarismoBiome: { findMany: jest.fn().mockResolvedValue([]), groupBy: jest.fn().mockResolvedValue([]) },
    aquarismoEquipment: { findMany: jest.fn().mockResolvedValue([]), groupBy: jest.fn().mockResolvedValue([]) },
    aquarismoPlant: { findMany: jest.fn().mockResolvedValue([]), groupBy: jest.fn().mockResolvedValue([]) },
    report: { groupBy: jest.fn().mockResolvedValue([]), findMany: jest.fn().mockResolvedValue([]) },
    aquarismoAssemblyEvent: { groupBy: jest.fn() },
    $queryRaw: jest.fn().mockResolvedValue([]),
  };
  const now = new Date('2026-12-01T12:00:00Z');
  let service: DashboardService;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(TenantContext, 'getTenantId').mockReturnValue('blog-1');
    service = new DashboardService(prisma as unknown as PrismaService);
  });

  const withEvents = (recent: { type: string; n: number }[], total: { type: string; n: number }[], biomes: { biomeSlug: string; n: number }[] = []) =>
    prisma.aquarismoAssemblyEvent.groupBy.mockImplementation(({ by, where }: { by: string[]; where: { createdAt?: unknown } }) =>
      Promise.resolve(by[0] === 'biomeSlug' ? biomes.map((b) => ({ biomeSlug: b.biomeSlug, _count: { _all: b.n } })) : group(where.createdAt ? recent : total)),
    );

  it('counts started, completed and PDFs for the last 30 days and for all time, with the completion rate', async () => {
    withEvents([{ type: 'STARTED', n: 8 }, { type: 'COMPLETED', n: 6 }, { type: 'PDF', n: 3 }], [{ type: 'STARTED', n: 40 }, { type: 'COMPLETED', n: 25 }, { type: 'PDF', n: 12 }]);
    const { builder } = await service.stats(now);
    expect(builder.periodDays).toBe(BUILDER_PERIOD_DAYS);
    expect(builder.last30).toEqual({ started: 8, completed: 6, pdfs: 3 });
    expect(builder.total).toEqual({ started: 40, completed: 25, pdfs: 12 });
    expect(builder.completionRate).toBe(75);
    const recentWhere = prisma.aquarismoAssemblyEvent.groupBy.mock.calls.map((c) => c[0].where.createdAt?.gte).find(Boolean) as Date;
    expect(recentWhere.toISOString()).toBe('2026-11-01T12:00:00.000Z');
  });

  it('has no completion rate without starts, and zeroes for missing types', async () => {
    withEvents([], []);
    const { builder } = await service.stats(now);
    expect(builder.last30).toEqual({ started: 0, completed: 0, pdfs: 0 });
    expect(builder.completionRate).toBeNull();
    expect(builder.topBiomes).toEqual([]);
    expect(builder.topSpecies).toEqual([]);
  });

  it('never shows a rate above 100%', async () => {
    withEvents([{ type: 'STARTED', n: 2 }, { type: 'COMPLETED', n: 5 }], []);
    expect((await service.stats(now)).builder.completionRate).toBe(100);
  });

  it('ranks biomes and species by completed projects, with their names', async () => {
    withEvents([], [], [{ biomeSlug: 'amazonia', n: 9 }, { biomeSlug: 'desconhecido', n: 1 }]);
    prisma.aquarismoBiome.findMany.mockImplementation(({ where }: { where: { slug?: unknown } }) =>
      Promise.resolve(where.slug ? [{ slug: 'amazonia', translations: [{ name: 'Amazônia' }] }] : []),
    );
    prisma.$queryRaw.mockResolvedValue([{ slug: 'paracheirodon-innesi', count: 14 }, { slug: 'sem-traducao', count: 2 }]);
    prisma.aquarismoSpecies.findMany.mockImplementation(({ where }: { where: { slug?: unknown } }) =>
      Promise.resolve(where.slug ? [{ slug: 'paracheirodon-innesi', scientificName: 'Paracheirodon innesi', translations: [{ commonName: 'Tetra-neon' }] }, { slug: 'sem-traducao', scientificName: 'Sine nomine', translations: [] }] : []),
    );
    const { builder } = await service.stats(now);
    expect(builder.topBiomes).toEqual([{ slug: 'amazonia', name: 'Amazônia', count: 9 }, { slug: 'desconhecido', name: 'desconhecido', count: 1 }]);
    expect(builder.topSpecies).toEqual([{ slug: 'paracheirodon-innesi', name: 'Tetra-neon', count: 14 }, { slug: 'sem-traducao', name: 'Sine nomine', count: 2 }]);
  });
});
