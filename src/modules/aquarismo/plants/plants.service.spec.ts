import { PlantsService } from './plants.service';

/** A busca monta o `where` do Prisma: confere os filtros que não são óbvios (luz até um nível, low tech). */
describe('PlantsService.findAll', () => {
  const findMany = jest.fn();
  const service = new PlantsService({ aquarismoPlant: { findMany } } as never);

  beforeEach(() => {
    jest.clearAllMocks();
    findMany.mockResolvedValue([]);
  });

  const where = () => (findMany.mock.calls[0][0] as { where: { AND: unknown[] } }).where.AND;

  it('shows only published and active plants to visitors', async () => {
    await service.findAll({}, 'pt-BR', false);
    expect(where()).toContainEqual({ status: 'ACTIVE', publication: 'PUBLISHED' });
  });

  it('lets editors see everything that is not deleted', async () => {
    await service.findAll({}, 'pt-BR', true);
    expect(where()).toContainEqual({ status: { not: 'DELETED' } });
  });

  it('"light" means plants that do fine with up to that much light', async () => {
    await service.findAll({ light: 'MEDIUM' }, 'pt-BR');
    expect(where()).toContainEqual({ light: { in: ['LOW', 'MEDIUM'] } });
  });

  it('"lowTech" means no injected CO2 and no more than medium light', async () => {
    await service.findAll({ lowTech: true }, 'pt-BR');
    expect(where()).toContainEqual({ co2: 'NOT_NEEDED', light: { in: ['LOW', 'MEDIUM'] } });
  });

  it('sorts by scientific name by default and by views or recency on request', async () => {
    await service.findAll({}, 'pt-BR');
    expect(findMany.mock.calls[0][0].orderBy).toEqual([{ scientificName: 'asc' }]);
    await service.findAll({ sort: 'views', limit: 4 }, 'pt-BR');
    expect(findMany.mock.calls[1][0]).toMatchObject({ orderBy: [{ views: 'desc' }, { scientificName: 'asc' }], take: 4 });
  });
});
