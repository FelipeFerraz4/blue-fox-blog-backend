-- Fotos de produto das fichas por tipo. Só preenche onde a imagem ainda está vazia (ou é a cena antiga do seed),
-- sem sobrescrever o que um editor trocou no painel. Fichas novas já nascem com a imagem pelo seed.
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/' || "slug" || '.webp'
WHERE "slug" IN ('co2-liquido', 'fertilizante-liquido', 'fertilizante-de-raiz', 'substrato', 'rochas', 'tronco')
  AND "image_url" IS NULL;

UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/bomba-de-ar.webp'
WHERE "slug" = 'bomba-de-ar' AND "image_url" = 'assets/images/equipment/aquarium-air-pump1.webp';

UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/co2-pressurizado.webp'
WHERE "slug" = 'co2-pressurizado' AND "image_url" = 'assets/images/equipment/co2-drop-checker-diffuser.webp';
