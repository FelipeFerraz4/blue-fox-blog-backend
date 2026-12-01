/** Funcionalidades que podem ser ligadas e desligadas pelo painel. Chave nova = linha nova aqui. */
export const FEATURE_KEYS = ['catalog', 'builder'] as const;
export type FeatureKey = (typeof FEATURE_KEYS)[number];
