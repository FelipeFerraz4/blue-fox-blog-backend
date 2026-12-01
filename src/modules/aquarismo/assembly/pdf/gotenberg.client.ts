import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';

/** Margens da página em polegadas (o Gotenberg usa polegadas): 16 mm laterais, 15 mm no topo, 20 mm embaixo (rodapé). */
const PAGE = { paperWidth: '8.27', paperHeight: '11.69', marginTop: '0.6', marginBottom: '0.8', marginLeft: '0.63', marginRight: '0.63' };

/**
 * Cliente do Gotenberg (container com Chromium) que converte um HTML em PDF. Fica fora do processo do NestJS:
 * a imagem do backend não carrega o Chromium. URL em `GOTENBERG_URL` (ex.: http://gotenberg:3000).
 * Qualquer falha vira 503: o resto da ferramenta continua funcionando sem o PDF.
 */
@Injectable()
export class GotenbergClient {
  private readonly logger = new Logger(GotenbergClient.name);
  private readonly timeoutMs = 25_000;

  /** Lida a cada chamada, para trocar sem reiniciar nos testes. */
  private get baseUrl(): string {
    return process.env.GOTENBERG_URL ?? 'http://localhost:3010';
  }

  async htmlToPdf(html: string, footer: string, fetchFn: typeof fetch = fetch): Promise<Buffer> {
    const form = new FormData();
    form.append('files', new Blob([html], { type: 'text/html' }), 'index.html');
    form.append('files', new Blob([footer], { type: 'text/html' }), 'footer.html');
    for (const [key, value] of Object.entries(PAGE)) form.append(key, value);
    form.append('printBackground', 'true');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const res = await fetchFn(`${this.baseUrl.replace(/\/$/, '')}/forms/chromium/convert/html`, { method: 'POST', body: form, signal: controller.signal });
      if (!res.ok) throw new Error(`Gotenberg answered ${res.status}`);
      return Buffer.from(await res.arrayBuffer());
    } catch (error) {
      this.logger.error(`PDF generation failed: ${(error as Error).message}`);
      throw new ServiceUnavailableException('The PDF service is unavailable. Try again in a moment.');
    } finally {
      clearTimeout(timer);
    }
  }
}
