-- Imagem de cada equipamento (arquivos em assets/images/equipment do front). Só preenche quem ainda não tem imagem.
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/filtro.webp' WHERE "slug" = 'filtro' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/aquecedor.webp' WHERE "slug" = 'aquecedor' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/iluminacao.webp' WHERE "slug" = 'iluminacao' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/kit-de-testes.webp' WHERE "slug" = 'kit-de-testes' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/bomba-de-circulacao.webp' WHERE "slug" = 'bomba-de-circulacao' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/co2-e-fertilizacao.webp' WHERE "slug" = 'co2-e-fertilizacao' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/substrato-e-hardscape.webp' WHERE "slug" = 'substrato-e-hardscape' AND "image_url" IS NULL;
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/movel-de-suporte.webp' WHERE "slug" = 'movel-de-suporte' AND "image_url" IS NULL;

-- Capas novas de cinco artigos em rascunho. Só troca a capa que ainda é a original do seed (não mexe em capa alterada à mão).
UPDATE "posts" SET "image_url" = 'assets/images/equipment/iluminacao-cena.webp' WHERE "slug" = 'aquarium-lighting-guide' AND "image_url" = 'assets/images/aquariums/aquarium1.webp';
UPDATE "posts" SET "image_url" = 'assets/images/equipment/substrato-e-hardscape-cena.webp' WHERE "slug" = 'aquarium-substrate-hardscape-guide' AND "image_url" = 'assets/images/aquariums/aquarium-and-golden-ratio.webp';
UPDATE "posts" SET "image_url" = 'assets/images/equipment/bomba-de-circulacao-cena.webp' WHERE "slug" = 'aquarium-pumps-aeration-guide' AND "image_url" = 'assets/images/equipment/aquarium-air-pump1.webp';
UPDATE "posts" SET "image_url" = 'assets/images/equipment/kit-de-testes-cena.webp' WHERE "slug" = 'water-test-kits-conditioners-guide' AND "image_url" = 'assets/images/aquariums/learning-aquariums.webp';
UPDATE "posts" SET "image_url" = 'assets/images/equipment/movel-de-suporte-cena.webp' WHERE "slug" = 'aquarium-stand-location-guide' AND "image_url" = 'assets/images/equipment/canister-filter1.webp';
