import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { PrismaService } from '../../prisma/prisma.service';
import { TenantContext } from '../tenant/tenant.context';
import { FeaturesController } from './features.controller';
import { FeaturesService } from './features.service';

describe('FeaturesService', () => {
  const prisma = { featureFlag: { findMany: jest.fn(), upsert: jest.fn().mockResolvedValue({}) } };
  let service: FeaturesService;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(TenantContext, 'getTenantId').mockReturnValue('blog-1');
    service = new FeaturesService(prisma as unknown as PrismaService);
  });

  it('has the catalog on and the builder off when nothing was ever set', async () => {
    prisma.featureFlag.findMany.mockResolvedValue([]);
    await expect(service.findAll()).resolves.toEqual({ catalog: true, builder: false, plants: false });
  });

  it('keeps the catalog off once an editor turns it off', async () => {
    prisma.featureFlag.findMany.mockResolvedValue([{ key: 'catalog', enabled: false }]);
    await expect(service.findAll()).resolves.toEqual({ catalog: false, builder: false, plants: false });
  });

  it('reads the stored value and ignores keys it does not know', async () => {
    prisma.featureFlag.findMany.mockResolvedValue([
      { key: 'catalog', enabled: true },
      { key: 'old-thing', enabled: true },
    ]);
    await expect(service.findAll()).resolves.toEqual({ catalog: true, builder: false, plants: false });
  });

  it('upserts per blog and key, recording who changed it', async () => {
    prisma.featureFlag.findMany.mockResolvedValue([{ key: 'catalog', enabled: true }]);
    const result = await service.set('catalog', true, 'user-1');
    expect(prisma.featureFlag.upsert).toHaveBeenCalledWith({
      where: { blogId_key: { blogId: 'blog-1', key: 'catalog' } },
      update: { enabled: true, updatedBy: 'user-1' },
      create: { blogId: 'blog-1', key: 'catalog', enabled: true, updatedBy: 'user-1' },
    });
    expect(result).toEqual({ catalog: true, builder: false, plants: false });
  });

  it('rejects an unknown feature without touching the database', async () => {
    await expect(service.set('nope', true)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.featureFlag.upsert).not.toHaveBeenCalled();
  });
});

describe('FeaturesController (HTTP)', () => {
  let app: INestApplication;
  const features = { findAll: jest.fn().mockResolvedValue({ catalog: false }), set: jest.fn().mockResolvedValue({ catalog: true }) };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [FeaturesController],
      providers: [{ provide: FeaturesService, useValue: features }],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }));
    app.use((req: { user?: unknown }, _res: unknown, next: () => void) => {
      req.user = { sub: 'u1' };
      next();
    });
    await app.init();
  });
  afterAll(() => app.close());

  it('GET returns the map of features', async () => {
    const res = await request(app.getHttpServer()).get('/v1/features').expect(200);
    expect(res.body).toEqual({ catalog: false });
  });

  it('PUT validates the body and passes the user to the service', async () => {
    await request(app.getHttpServer()).put('/v1/features/catalog').send({ enabled: 'yes' }).expect(400);
    await request(app.getHttpServer()).put('/v1/features/catalog').send({ enabled: true }).expect(200);
    expect(features.set).toHaveBeenCalledWith('catalog', true, 'u1');
  });
});
