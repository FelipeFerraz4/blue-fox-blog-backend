/** Funcionalidades que podem ser ligadas e desligadas pelo painel. Chave nova = linha nova aqui. */
export const FEATURE_KEYS = ['catalog', 'builder'] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];

/**
 * Valor enquanto ninguém escolheu no painel. O catálogo já vai ao ar (só mostra fichas publicadas);
 * o "Monte seu aquário" espera o editor ligar. A escolha do painel fica no banco e vale sobre isto.
 */
export const DEFAULT_FLAGS: Readonly<Record<FeatureKey, boolean>> = { catalog: true, builder: false };
