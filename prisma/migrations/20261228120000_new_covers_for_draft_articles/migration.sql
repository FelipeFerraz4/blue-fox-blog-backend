-- Capas novas de sete artigos em rascunho (arquivos em assets/images/aquariums do front).
-- Só troca a capa que ainda é a original do seed (não mexe em capa alterada à mão).
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/freshwater-vs-saltwater-cover.webp' WHERE "slug" = 'freshwater-vs-saltwater-aquarium' AND "image_url" = 'assets/images/aquariums/aquariums1.webp';
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/low-tech-vs-high-tech-cover.webp' WHERE "slug" = 'low-tech-vs-high-tech-aquarium' AND "image_url" = 'assets/images/aquariums/aquarium7.webp';
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/planted-vs-decorative-cover.webp' WHERE "slug" = 'planted-vs-decorative-aquarium' AND "image_url" = 'assets/images/aquariums/aquariums3.webp';
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/hobby-vs-breeding-aquarium-cover.webp' WHERE "slug" = 'hobby-vs-breeding-aquarium' AND "image_url" = 'assets/images/aquariums/fish-farming1.webp';
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/aquarium-cycling-cover.webp' WHERE "slug" = 'aquarium-cycling-guide' AND "image_url" = 'assets/images/aquariums/aquarium3.webp';
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/amazon-biotope-aquarium.webp' WHERE "slug" = 'amazon-biome-aquarium' AND "image_url" = 'assets/images/aquariums/aquarium5.webp';
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/southeast-asia-biotope-aquarium.webp' WHERE "slug" = 'southeast-asia-biome-aquarium' AND "image_url" = 'assets/images/fish/betta_fish_natural_habitat.webp';
