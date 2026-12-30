import { PrismaService } from '../../prisma/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { DashboardService } from './dashboard.service';

const pt = (key: string, value: string) => [{ [key]: value }];

describe('DashboardService: views and content situation', () => {
  const prisma = {
    category: { findMany: jest.fn() },
    post: { groupBy: jest.fn(), findMany: jest.fn() },
    aquarismoSpecies: { groupBy: jest.fn(), findMany: jest.fn() },
    aquarismoFamily: { findMany: jest.fn() },
    aquarismoBiome: { findMany: jest.fn(), groupBy: jest.fn() },
    aquarismoEquipment: { findMany: jest.fn(), groupBy: jest.fn() },
    aquarismoPlant: { findMany: jest.fn().mockResolvedValue([]), groupBy: jest.fn().mockResolvedValue([]) },
    report: { groupBy: jest.fn().mockResolvedValue([]), findMany: jest.fn().mockResolvedValue([]) },
    aquarismoAssemblyEvent: { groupBy: jest.fn().mockResolvedValue([]) },
    $queryRaw: jest.fn().mockResolvedValue([]),
  };
  let service: DashboardService;

  const species = (slug: string, name: string, publication: string, views: number, family: string | null, biomes: string[]) => ({
    slug,
    scientificName: `${name} sp.`,
    publication,
    status: 'ACTIVE',
    views,
    translations: pt('commonName', name),
    family: family ? { slug: family, scientificName: family, translations: pt('name', `Família ${family}`) } : null,
    biomes: biomes.map((b) => ({ biome: { slug: b } })),
  });

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(TenantContext, 'getTenantId').mockReturnValue('blog-1');
    service = new DashboardService(prisma as unknown as PrismaService);
    prisma.category.findMany.mockResolvedValue([{ id: 'c1', name: 'Peixes', slug: 'peixes' }, { id: 'c2', name: 'Equipamentos', slug: 'equipamentos' }]);
    prisma.post.groupBy.mockResolvedValue([
      { categoryId: 'c1', published: true, _count: { _all: 2 } },
      { categoryId: 'c1', published: false, _count: { _all: 3 } },
      { categoryId: 'c2', published: true, _count: { _all: 1 } },
    ]);
    prisma.post.findMany.mockResolvedValue([
      { title: 'Betta', slug: 'betta', views: BigInt(40), categoryId: 'c1' },
      { title: 'Neon', slug: 'neon', views: BigInt(10), categoryId: 'c1' },
      { title: 'Filtro', slug: 'filtro', views: BigInt(30), categoryId: 'c2' },
    ]);
    prisma.aquarismoSpecies.groupBy.mockResolvedValue([{ publication: 'PUBLISHED', _count: { _all: 2 } }, { publication: 'REVIEWED', _count: { _all: 1 } }]);
    prisma.aquarismoSpecies.findMany.mockImplementation((args: { where: { OR?: unknown } }) =>
      Promise.resolve(
        args.where.OR
          ? []
          : [
              species('betta-splendens', 'Betta', 'PUBLISHED', 25, 'osphro', ['sudeste']),
              species('guppy', 'Guppy', 'PUBLISHED', 5, 'poec', ['amazonia', 'sudeste']),
              species('tetra', 'Tetra', 'REVIEWED', 99, 'poec', ['amazonia']),
            ],
      ),
    );
    prisma.aquarismoFamily.findMany.mockResolvedValue([
      { slug: 'osphro', scientificName: 'Osphro', translations: pt('name', 'Osfronemídeos'), _count: { species: 1 } },
      { slug: 'poec', scientificName: 'Poec', translations: pt('name', 'Poecilídeos'), _count: { species: 2 } },
    ]);
    prisma.aquarismoBiome.findMany.mockImplementation((args: { where: { publication?: string } }) =>
      Promise.resolve(
        args.where.publication
          ? [{ slug: 'amazonia', views: 7, translations: pt('name', 'Amazônia') }]
          : [
              { slug: 'amazonia', translations: pt('name', 'Amazônia'), _count: { species: 2 } },
              { slug: 'sudeste', translations: pt('name', 'Sudeste'), _count: { species: 2 } },
            ],
      ),
    );
    prisma.aquarismoBiome.groupBy.mockResolvedValue([{ publication: 'PUBLISHED', _count: { _all: 1 } }, { publication: 'REVIEWED', _count: { _all: 2 } }]);
    prisma.aquarismoEquipment.groupBy.mockResolvedValue([{ publication: 'DRAFT', _count: { _all: 1 } }]);
    prisma.aquarismoEquipment.findMany.mockResolvedValue([{ slug: 'aquecedor', views: 3, translations: pt('name', 'Aquecedor') }]);
  });

  it('counts the views of public pages only and ranks them', async () => {
    const { views } = await service.stats();
    // O tetra (revisado, não público) tem 99 visitas e não entra.
    expect(views.items.map((i) => `${i.kind}:${i.slug}:${i.views}`)).toEqual([
      'article:betta:40', 'article:filtro:30', 'species:betta-splendens:25', 'article:neon:10', 'biome:amazonia:7', 'species:guppy:5', 'equipment:aquecedor:3',
    ]);
    expect(views).toMatchObject({ total: 120, pages: 7, average: 17.1, topAverage: 22.4 });
    expect(views.items.find((i) => i.slug === 'betta-splendens')?.group).toBe('Família osphro');
    expect(views.byKind.find((k) => k.kind === 'article')).toMatchObject({ pages: 3, views: 80 });
  });

  it('adds the views to the category, family and biome tables', async () => {
    const stats = await service.stats();
    expect(stats.posts.byCategory.map((c) => [c.category, c.views])).toEqual([['Peixes', 50], ['Equipamentos', 30]]);
    expect(stats.species.byFamily.map((f) => [f.slug, f.count, f.views])).toEqual([['osphro', 1, 25], ['poec', 2, 5]]);
    expect(stats.species.byBiome.map((b) => [b.slug, b.views])).toEqual([['amazonia', 5], ['sudeste', 30]]);
  });

  it('gives the situation of every kind of content side by side', async () => {
    const { content } = await service.stats();
    expect(content.article).toEqual({ PUBLISHED: 3, REVIEWED: 0, DRAFT: 3 });
    expect(content.species).toEqual({ DRAFT: 0, REVIEWED: 1, PUBLISHED: 2 });
    expect(content.biome).toEqual({ DRAFT: 0, REVIEWED: 2, PUBLISHED: 1 });
    expect(content.equipment).toEqual({ DRAFT: 1, REVIEWED: 0, PUBLISHED: 0 });
  });
});
