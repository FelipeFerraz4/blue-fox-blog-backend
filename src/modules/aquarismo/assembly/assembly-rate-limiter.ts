import { Injectable } from '@nestjs/common';

/**
 * Janela deslizante por IP, em memória. Reinicia com o processo; não substitui um limitador distribuído se houver
 * várias instâncias. As subclasses definem os limites de cada endpoint.
 */
class SlidingWindowLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly max: number,
    private readonly windowMs: number,
  ) {}

  allow(ip: string, now = Date.now()): boolean {
    const recent = (this.hits.get(ip) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.max) {
      this.hits.set(ip, recent);
      return false;
    }
    recent.push(now);
    this.hits.set(ip, recent);
    if (this.hits.size > 10_000) this.prune(now);
    return true;
  }

  private prune(now: number) {
    for (const [ip, times] of this.hits) {
      if (times.every((t) => now - t >= this.windowMs)) this.hits.delete(ip);
    }
  }
}

/** PDFs por IP: gerar PDF usa Chromium (CPU e memória), então o limite é bem menor que o do resto da API. */
@Injectable()
export class AssemblyRateLimiter extends SlidingWindowLimiter {
  static readonly MAX_PER_WINDOW = 10;
  static readonly WINDOW_MS = 10 * 60 * 1000;

  constructor() {
    super(AssemblyRateLimiter.MAX_PER_WINDOW, AssemblyRateLimiter.WINDOW_MS);
  }
}

/** Eventos de métrica por IP: um projeto envia 2 (início e conclusão); o limite só contém abuso. */
@Injectable()
export class AssemblyEventRateLimiter extends SlidingWindowLimiter {
  static readonly MAX_PER_WINDOW = 30;
  static readonly WINDOW_MS = 10 * 60 * 1000;

  constructor() {
    super(AssemblyEventRateLimiter.MAX_PER_WINDOW, AssemblyEventRateLimiter.WINDOW_MS);
  }
}

/** IP do cliente atrás do nosso proxy: a última entrada do X-Forwarded-For (a que o proxy acrescentou). */
export function clientIp(headers: Record<string, string | string[] | undefined>, fallback = 'unknown'): string {
  const forwarded = headers['x-forwarded-for'];
  const value = Array.isArray(forwarded) ? forwarded.join(',') : forwarded;
  const last = value?.split(',').map((s) => s.trim()).filter(Boolean).pop();
  const real = headers['x-real-ip'];
  return last ?? (Array.isArray(real) ? real[0] : real) ?? fallback;
}
