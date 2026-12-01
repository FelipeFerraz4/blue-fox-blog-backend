import { Injectable } from '@nestjs/common';

/**
 * Limite de PDFs por IP, em memória (janela deslizante). Gerar PDF usa Chromium (CPU e memória), então o limite é
 * bem menor que o do restante da API. Reinicia com o processo; não substitui um limitador distribuído se houver
 * várias instâncias.
 */
@Injectable()
export class AssemblyRateLimiter {
  static readonly MAX_PER_WINDOW = 10;
  static readonly WINDOW_MS = 10 * 60 * 1000;

  private readonly hits = new Map<string, number[]>();

  allow(ip: string, now = Date.now()): boolean {
    const recent = (this.hits.get(ip) ?? []).filter((t) => now - t < AssemblyRateLimiter.WINDOW_MS);
    if (recent.length >= AssemblyRateLimiter.MAX_PER_WINDOW) {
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
      if (times.every((t) => now - t >= AssemblyRateLimiter.WINDOW_MS)) this.hits.delete(ip);
    }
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
