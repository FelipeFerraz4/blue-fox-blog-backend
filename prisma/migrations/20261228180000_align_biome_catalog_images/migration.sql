-- Imagens dos biomas no catálogo alinhadas às novas imagens dos artigos de bioma
-- (arquivos em assets/images/aquariums do front).
-- Só troca a imagem que ainda é a original do seed (não mexe em imagem alterada no painel).
UPDATE "aquarismo_biomes" SET "image_url" = 'assets/images/aquariums/amazon-biotope-aquarium.webp' WHERE "slug" = 'amazonia' AND "image_url" = 'assets/images/aquariums/aquarium5.webp';
UPDATE "aquarismo_biomes" SET "image_url" = 'assets/images/aquariums/southeast-asia-biotope-aquarium.webp' WHERE "slug" = 'sudeste-asiatico' AND "image_url" = 'assets/images/fish/betta_fish_natural_habitat.webp';
UPDATE "aquarismo_biomes" SET "image_url" = 'assets/images/aquariums/african-lakes-rockscape-cichlids.webp' WHERE "slug" = 'lagos-africanos' AND "image_url" = 'assets/images/aquariums/african-lakes-biome.webp';
