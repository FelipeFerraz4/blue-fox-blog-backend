import { PrismaService } from '../../../prisma/prisma.service';
import { TenantContext } from '../../tenant/tenant.context';
import { AssemblyEventsService } from './assembly-events.service';

describe('AssemblyEventsService', () => {
  const prisma = {
    aquarismoSpecies: { findMany: jest.fn() },
    aquarismoBiome: { findFirst: jest.fn() },
    aquarismoAssemblyEvent: { create: jest.fn().mockResolvedValue({}) },
  };
  let service: AssemblyEventsService;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(TenantContext, 'getTenantId').mockReturnValue('blog-1');
    service = new AssemblyEventsService(prisma as unknown as PrismaService);
  });

  it('stores only the species and the biome that exist in the catalogue, with no personal data', async () => {
    prisma.aquarismoSpecies.findMany.mockResolvedValue([{ slug: 'danio-rerio' }]);
    prisma.aquarismoBiome.findFirst.mockResolvedValue({ slug: 'amazonia' });
    await service.record('COMPLETED', { biomeSlug: 'amazonia', speciesSlugs: ['danio-rerio', 'fake-fish', 'danio-rerio'] });
    expect(prisma.aquarismoSpecies.findMany).toHaveBeenCalledWith({ where: { blogId: 'blog-1', slug: { in: ['danio-rerio', 'fake-fish'] } }, select: { slug: true } });
    expect(prisma.aquarismoAssemblyEvent.create).toHaveBeenCalledWith({ data: { blogId: 'blog-1', type: 'COMPLETED', biomeSlug: 'amazonia', speciesSlugs: ['danio-rerio'] } });
  });

  it('records an event with no biome or species without querying the catalogue', async () => {
    await service.record('STARTED');
    expect(prisma.aquarismoSpecies.findMany).not.toHaveBeenCalled();
    expect(prisma.aquarismoBiome.findFirst).not.toHaveBeenCalled();
    expect(prisma.aquarismoAssemblyEvent.create).toHaveBeenCalledWith({ data: { blogId: 'blog-1', type: 'STARTED', biomeSlug: null, speciesSlugs: [] } });
  });

  it('drops an unknown biome instead of storing it', async () => {
    prisma.aquarismoBiome.findFirst.mockResolvedValue(null);
    await service.record('PDF', { biomeSlug: 'nowhere' });
    expect(prisma.aquarismoAssemblyEvent.create).toHaveBeenCalledWith({ data: expect.objectContaining({ biomeSlug: null }) });
  });

  it('never breaks the reader flow: a database failure is swallowed', async () => {
    prisma.aquarismoAssemblyEvent.create.mockRejectedValueOnce(new Error('db down'));
    await expect(service.record('PDF')).resolves.toBeUndefined();
  });
});
