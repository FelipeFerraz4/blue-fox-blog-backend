-- Imagens das fichas de plantas (arquivos no repo do front). Só preenche onde ainda está vazio,
-- sem sobrescrever o que um editor definiu no painel. Fichas novas já nascem com a imagem pelo seed.
UPDATE "aquarismo_plants" SET "image_url" = 'assets/images/plants/' || "slug" || '.webp'
WHERE "image_url" IS NULL
  AND "slug" IN ('anubias-barteri-nana', 'microsorum-pteropus', 'cryptocoryne-wendtii', 'echinodorus-bleheri', 'vallisneria-spiralis',
                 'ceratophyllum-demersum', 'limnobium-laevigatum', 'salvinia-auriculata', 'bacopa-caroliniana', 'rotala-rotundifolia',
                 'taxiphyllum-barbieri', 'eleocharis-parvula', 'monte-carlo');
