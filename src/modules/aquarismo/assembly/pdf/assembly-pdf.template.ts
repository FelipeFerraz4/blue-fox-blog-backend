import { AssemblyReview } from '../assembly.rule';
import { formatNumber } from '../assembly.messages';
import { label } from './assembly-pdf.labels';

/**
 * Ficha técnica em PDF do projeto de aquário. Visual de documento técnico (folha de especificação), de propósito
 * diferente do layout do blog: tipografia sóbria, tabelas com bordas finas, seções numeradas, valores em fonte
 * monoespaçada, quase sem cor e sem depender dela (os níveis de alerta saem em texto: [PROBLEMA], [ATENÇÃO]).
 * Texto real e selecionável (nada de imagem da página), com títulos e tabelas com cabeçalho.
 * Todo texto dinâmico passa por `esc()`: o HTML vai para um Chromium.
 */

export interface PdfMeta {
  /** Origem pública do site, para as referências (ex.: https://bluefoxaquarismo.space). */
  origin: string;
  now: Date;
  /** Identificador curto do documento. */
  docId: string;
}

const ESC: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, (c) => ESC[c]);

const CSS = `
* { box-sizing: border-box; }
html { font-family: "Liberation Sans", "Helvetica Neue", Arial, sans-serif; font-size: 9.5pt; color: #111; }
body { margin: 0; line-height: 1.4; }
.mono, td.num, .doc-id, .val { font-family: "Liberation Mono", "Courier New", monospace; }
header.doc { border-top: 4px solid #111; border-bottom: 1px solid #111; padding: 8px 0 7px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
.brand { font-size: 8pt; letter-spacing: 0.14em; text-transform: uppercase; }
h1 { margin: 2px 0 0; font-size: 17pt; line-height: 1.15; font-weight: 700; letter-spacing: -0.01em; }
.scope { margin-top: 2px; font-size: 9pt; color: #333; }
.meta { text-align: right; font-size: 8pt; line-height: 1.5; white-space: nowrap; }
.status-box { margin: 10px 0 2px; border: 1.5px solid #111; padding: 6px 10px; display: flex; justify-content: space-between; font-size: 9pt; }
.status-box strong { letter-spacing: 0.04em; }
h2 { margin: 15px 0 5px; padding-bottom: 2px; font-size: 10pt; text-transform: uppercase; letter-spacing: 0.06em; border-bottom: 1px solid #111; break-after: avoid; }
table { width: 100%; border-collapse: collapse; margin: 3px 0 4px; font-size: 8.8pt; }
th, td { border: 0.6pt solid #555; padding: 3px 6px; text-align: left; vertical-align: top; }
th { background: #e8e8e8; font-weight: 700; font-size: 8pt; text-transform: uppercase; letter-spacing: 0.03em; }
th[scope="row"] { width: 38%; background: #f3f3f3; text-transform: none; letter-spacing: 0; font-size: 8.8pt; }
td.num { text-align: right; white-space: nowrap; }
tr { break-inside: avoid; }
tr.total td { background: #f3f3f3; font-weight: 700; }
ul.plain { margin: 3px 0; padding-left: 0; list-style: none; }
ul.plain li { margin: 0 0 3px; padding-left: 0; }
.lvl { display: inline-block; min-width: 74px; font-family: "Liberation Mono", "Courier New", monospace; font-weight: 700; font-size: 8.4pt; }
.note { margin: 3px 0 0; font-size: 8pt; color: #333; }
.chk { font-family: "Liberation Mono", "Courier New", monospace; }
.opt { font-style: italic; }
.disclaimer { margin-top: 16px; padding-top: 6px; border-top: 1px solid #111; font-size: 7.8pt; color: #333; }
a { color: #111; text-decoration: underline; word-break: break-all; }
`;

const row = (cells: string[], header = false) => `<tr>${cells.map((c) => (header ? `<th scope="col">${c}</th>` : c)).join('')}</tr>`;
const td = (v: unknown, cls = '') => `<td${cls ? ` class="${cls}"` : ''}>${esc(v)}</td>`;
const range = (locale: string, r: { min: number; max: number } | null, none: string) => {
  const n = (x: number) => formatNumber(locale, x);
  return r ? (r.min === r.max ? n(r.min) : `${n(r.min)} – ${n(r.max)}`) : none;
};

/** Estatuto de cada nível em texto, para não depender de cor. */
const levelTag = (locale: string, level: string) => `<span class="lvl">${esc(label(locale, `alert.${level}`))}</span>`;

export function renderAssemblyPdf(review: AssemblyReview, meta: PdfMeta): { html: string; footer: string } {
  const L = review.locale;
  const t = (key: string, params?: Record<string, string | number>) => label(L, key, params);
  const n = (x: number) => formatNumber(L, x);
  const date = new Intl.DateTimeFormat(L, { dateStyle: 'long', timeZone: 'UTC' }).format(meta.now);
  const prefix = L === 'pt-BR' ? '' : `/${L}`;

  const project = [
    [t('f.water'), t('v.water')],
    [t('f.tech'), t('v.tech')],
    [t('f.purpose'), t('v.purpose')],
    [t('f.decor'), review.planted ? t('v.planted') : t('v.decorative')],
    [t('f.biome'), review.biome?.name ?? t('v.none')],
  ];

  const fishRows = review.fish.map((f) =>
    row([
      td(f.commonName),
      `<td><em>${esc(f.scientificName)}</em></td>`,
      td(f.count, 'num'),
      td(f.sex ? t(`sex.${f.sex}`) : t('v.none')),
      td(`${n(f.adultSizeCm)} cm`, 'num'),
      td(f.minGroupSize, 'num'),
      td(f.layers.map((l) => t(`layer.${l}`)).join(', ')),
      td(t(`temperament.${f.temperament}`)),
      td(t(`difficulty.${f.difficulty}`)),
    ]),
  );

  const plantRows = review.plants.map((p) =>
    row([
      td(p.commonName),
      `<td><em>${esc(p.scientificName)}</em></td>`,
      td(t(`placement.${p.placement}`)),
      td(`${n(p.maxHeightCm)} cm`, 'num'),
      td(t(`light.${p.light}`)),
      td(t(`difficulty.${p.difficulty}`)),
    ]),
  );

  const paramRows = [
    ...review.fish.map((f) => row([td(f.commonName), td(range(L, f.temperatureC, '—'), 'num'), td(range(L, f.ph, '—'), 'num'), td(f.gh ? range(L, f.gh, '—') : '—', 'num')])),
    `<tr class="total">${td(t('row.common'))}${td(range(L, review.parameters.temperatureC, t('p.noCommon')), 'num')}${td(range(L, review.parameters.ph, t('p.noCommon')), 'num')}${td(review.parameters.gh ? range(L, review.parameters.gh, t('p.noCommon')) : '—', 'num')}</tr>`,
  ];

  const tk = review.tank;
  const dims = tk.lengthCm && tk.widthCm && tk.heightCm ? `${n(tk.lengthCm)} × ${n(tk.widthCm)} × ${n(tk.heightCm)} cm` : null;
  const tankRows: [string, string][] = [
    [t('k.volume'), tk.volumeAssumed ? t('k.volumeAssumed', { volume: tk.volumeL }) : `${n(tk.volumeL)} L`],
    [t('k.minVolume'), `${n(tk.minVolumeL)} L`],
    [t('k.suggestedVolume'), `${n(tk.suggestedVolumeL)} L`],
    ...(dims ? ([[t('k.dims'), dims]] as [string, string][]) : []),
    ...(tk.volumeFromDimensionsL != null ? ([[t('k.dimsVolume'), `${n(tk.volumeFromDimensionsL)} L`]] as [string, string][]) : []),
    [t('k.minLength'), `${n(tk.minLengthCm)} cm`],
    [t('k.stocking'), `${t('k.stockingValue', { load: review.stocking.cmPerLiter, total: review.stocking.totalFish, cm: review.stocking.totalAdultCm })} · ${t(`lvl.${review.stocking.level}`)}`],
    [t('k.weight'), `${n(tk.weightKg.min)} – ${n(tk.weightKg.max)} kg`],
  ];

  const equipmentRows = review.equipment.map((e) =>
    row([
      td(e.name),
      td(e.recommended ? `${n(e.recommended.min)} – ${n(e.recommended.max)} ${e.recommended.unit}` : '—', 'num'),
      td(e.sizingNote ?? e.description),
    ]),
  );

  const alertItems = review.alerts.map((a) => `<li>${levelTag(L, a.level)} ${esc(a.message)}</li>`);

  const scheduleRows = review.schedule.map((s) => row([td(s.when), td(s.title), td(s.text)]));

  const shopRows = review.shoppingList.map((s) =>
    row([
      `<td class="chk">[&nbsp;]</td>`,
      `<td>${esc(s.label)}${s.optional ? ` <span class="opt">(${esc(t('shop.optional'))})</span>` : ''}</td>`,
      td(s.detail ?? ''),
    ]),
  );

  const refs = review.articles.map((a) => `<li>${esc(a.title)} — <a href="${esc(`${meta.origin}${prefix}/articles/${a.slug}`)}">${esc(`${meta.origin}${prefix}/articles/${a.slug}`)}</a></li>`);

  const html = `<!doctype html>
<html lang="${esc(L)}"><head><meta charset="utf-8"><title>${esc(t('doc.title'))}</title><style>${CSS}</style></head>
<body>
<header class="doc">
  <div>
    <div class="brand">${esc(t('doc.brand'))}</div>
    <h1>${esc(t('doc.title'))}</h1>
    <div class="scope">${esc(t('doc.scope'))}</div>
  </div>
  <div class="meta"><div>${esc(t('doc.id'))}: <span class="doc-id">${esc(meta.docId)}</span></div><div>${esc(t('doc.date'))}: ${esc(date)}</div></div>
</header>
<div class="status-box"><span>${esc(t('doc.status'))}</span><strong>${esc(t(`status.${review.status}`))}</strong></div>

<h2>${esc(t('sec.1'))}</h2>
<table><tbody>${project.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th>${td(v)}</tr>`).join('')}</tbody></table>

<h2>${esc(t('sec.2'))}</h2>
<table><thead>${row([t('th.species'), t('th.scientific'), t('th.qty'), t('th.sex'), t('th.size'), t('th.group'), t('th.layer'), t('th.temperament'), t('th.difficulty')].map(esc), true)}</thead><tbody>${fishRows.join('')}</tbody></table>
${plantRows.length ? `<p class="note"><strong>${esc(t('plants.title'))}</strong></p>
<table><thead>${row([t('th.plant'), t('th.scientific'), t('th.placement'), t('th.height'), t('th.light'), t('th.difficulty')].map(esc), true)}</thead><tbody>${plantRows.join('')}</tbody></table>
<p class="note">${esc(t('plants.note'))}</p>` : ''}

<h2>${esc(t('sec.3'))}</h2>
<table><thead>${row([t('th.species'), t('th.temp'), t('th.ph'), t('th.gh')].map(esc), true)}</thead><tbody>${paramRows.join('')}</tbody></table>
${review.parameters.suggestedTemperatureC != null ? `<p class="note">${esc(t('p.suggested', { temp: review.parameters.suggestedTemperatureC }))}</p>` : ''}
<p class="note">${esc(t('p.note'))}</p>

<h2>${esc(t('sec.4'))}</h2>
<table><tbody>${tankRows.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th>${td(v, 'val')}</tr>`).join('')}</tbody></table>

${review.equipment.length ? `<h2>${esc(t('sec.5'))}</h2>
<table><thead>${row([t('th.item'), t('th.sizing'), t('th.note')].map(esc), true)}</thead><tbody>${equipmentRows.join('')}</tbody></table>` : ''}

<h2>${esc(t('sec.6'))}</h2>
<p class="note">${esc(t('alert.compat'))}: <strong>${esc(t(`compat.${review.compatibilityLevel}`))}</strong></p>
${alertItems.length ? `<ul class="plain">${alertItems.join('')}</ul>` : `<p>${esc(t('alert.none'))}</p>`}

<h2>${esc(t('sec.7'))}</h2>
<table><thead>${row([t('th.when'), t('th.step'), t('th.desc')].map(esc), true)}</thead><tbody>${scheduleRows.join('')}</tbody></table>

<h2>${esc(t('sec.8'))}</h2>
<table><thead>${row(['', t('th.item'), t('th.detail')].map(esc), true)}</thead><tbody>${shopRows.join('')}</tbody></table>

<h2>${esc(t('sec.9'))}</h2>
<p class="note">${esc(t('ref.intro'))}</p>
<ul class="plain">${refs.join('')}</ul>

<p class="disclaimer">${esc(t('disclaimer'))}</p>
</body></html>`;

  // Rodapé do Gotenberg: estilos só por classe (um seletor solto como `div` vazava para o documento) e tabela no lugar de
  // flex, que o modelo de rodapé do Chromium não renderiza direito.
  const footer = `<!doctype html><html><head><meta charset="utf-8"><style>
.bf-footer { width: 100%; box-sizing: border-box; padding: 0 16mm; font-family: "Liberation Sans", Arial, sans-serif; font-size: 7pt; color: #333; }
.bf-footer table { width: 100%; border-collapse: collapse; border-top: 0.6pt solid #555; }
.bf-footer td { padding-top: 3px; }
.bf-footer td.mid { text-align: center; font-family: "Liberation Mono", "Courier New", monospace; }
.bf-footer td.end { text-align: right; }
</style></head><body style="margin:0"><div class="bf-footer"><table><tr><td>${esc(t('footer.site'))}</td><td class="mid">${esc(meta.docId)}</td><td class="end">${esc(t('footer.page'))} <span class="pageNumber"></span> ${esc(t('footer.of'))} <span class="totalPages"></span></td></tr></table></div></body></html>`;

  return { html, footer };
}
