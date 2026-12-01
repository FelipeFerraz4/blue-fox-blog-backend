import { INestApplication, ServiceUnavailableException, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import * as request from 'supertest';
import { AssemblyController } from './assembly.controller';
import { AssemblyRateLimiter, clientIp } from './assembly-rate-limiter';
import { AssemblyService } from './assembly.service';

describe('AssemblyRateLimiter', () => {
  it('allows 10 PDFs per IP in 10 minutes, then blocks until the window passes', () => {
    const limiter = new AssemblyRateLimiter();
    const t0 = 1_000_000;
    for (let i = 0; i < 10; i++) expect(limiter.allow('1.1.1.1', t0 + i)).toBe(true);
    expect(limiter.allow('1.1.1.1', t0 + 50)).toBe(false);
    expect(limiter.allow('2.2.2.2', t0 + 50)).toBe(true);
    expect(limiter.allow('1.1.1.1', t0 + AssemblyRateLimiter.WINDOW_MS + 5)).toBe(true);
  });

  it('reads the last X-Forwarded-For entry (the one added by our proxy)', () => {
    expect(clientIp({ 'x-forwarded-for': '6.6.6.6, 10.0.0.9' })).toBe('10.0.0.9');
    expect(clientIp({}, '::1')).toBe('::1');
  });
});

describe('AssemblyController (HTTP)', () => {
  let app: INestApplication;
  const review = jest.fn().mockResolvedValue({ status: 'OK' });
  const pdf = jest.fn();
  const body = { species: [{ slug: 'paracheirodon-innesi', count: 10 }], volumeL: 100, planted: true };

  beforeEach(async () => {
    review.mockClear();
    pdf.mockReset().mockResolvedValue({ buffer: Buffer.from('%PDF-1.7 fake'), filename: 'ficha.pdf' });
    const moduleRef = await Test.createTestingModule({
      controllers: [AssemblyController],
      providers: [{ provide: AssemblyService, useValue: { review, pdf } }, AssemblyRateLimiter],
    }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
    await app.init();
  });
  afterEach(() => app.close());

  it('reviews a valid project', async () => {
    const res = await request(app.getHttpServer()).post('/v1/aquarismo/assembly/review').send(body).expect(200);
    expect(res.body).toEqual({ status: 'OK' });
    expect(review.mock.calls[0][0].species[0].slug).toBe('paracheirodon-innesi');
  });

  it.each([
    ['no species', { species: [] }],
    ['count 0', { species: [{ slug: 'danio-rerio', count: 0 }] }],
    ['bad slug', { species: [{ slug: 'Danio Rerio', count: 3 }] }],
    ['huge volume', { ...body, volumeL: 99999 }],
    ['unknown field', { ...body, waterType: 'SALT' }],
    ['bad sex', { species: [{ slug: 'betta-splendens', count: 1, sex: 'x' }] }],
  ])('rejects an invalid project: %s', async (_name, payload) => {
    await request(app.getHttpServer()).post('/v1/aquarismo/assembly/review').send(payload).expect(400);
    expect(review).not.toHaveBeenCalled();
  });

  it('returns the PDF as an attachment, never cached', async () => {
    const res = await request(app.getHttpServer()).post('/v1/aquarismo/assembly/pdf').send(body).expect(200);
    expect(res.headers['content-type']).toContain('application/pdf');
    expect(res.headers['content-disposition']).toBe('attachment; filename="ficha.pdf"');
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.body.toString()).toBe('%PDF-1.7 fake');
  });

  it('limits PDFs per IP with a 429', async () => {
    for (let i = 0; i < AssemblyRateLimiter.MAX_PER_WINDOW; i++) await request(app.getHttpServer()).post('/v1/aquarismo/assembly/pdf').send(body).expect(200);
    await request(app.getHttpServer()).post('/v1/aquarismo/assembly/pdf').send(body).expect(429);
    expect(pdf).toHaveBeenCalledTimes(AssemblyRateLimiter.MAX_PER_WINDOW);
  });

  it('answers 503 when the PDF service is down, and the review keeps working', async () => {
    pdf.mockRejectedValue(new ServiceUnavailableException('down'));
    await request(app.getHttpServer()).post('/v1/aquarismo/assembly/pdf').send(body).expect(503);
    await request(app.getHttpServer()).post('/v1/aquarismo/assembly/review').send(body).expect(200);
  });
});
