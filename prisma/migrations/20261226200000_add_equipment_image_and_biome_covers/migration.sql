-- AlterTable
ALTER TABLE "aquarismo_equipment" ADD COLUMN     "image_url" VARCHAR(255);

-- Biomas já cadastrados sem imagem recebem a capa do guia correspondente (não mexe em quem já tem imagem).
UPDATE "aquarismo_biomes" SET "image_url" = 'assets/images/aquariums/aquarium5.webp' WHERE "slug" = 'amazonia' AND "image_url" IS NULL;
UPDATE "aquarismo_biomes" SET "image_url" = 'assets/images/fish/betta_fish_natural_habitat.webp' WHERE "slug" = 'sudeste-asiatico' AND "image_url" IS NULL;
UPDATE "aquarismo_biomes" SET "image_url" = 'assets/images/aquariums/african-lakes-biome.webp' WHERE "slug" = 'lagos-africanos' AND "image_url" IS NULL;
