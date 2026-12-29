-- Capa do artigo dos lagos africanos: foto de aquário real no lugar da ilustração (arquivo em assets/images/aquariums do front).
-- Só troca a capa que ainda é a original do seed (não mexe em capa alterada à mão).
UPDATE "posts" SET "image_url" = 'assets/images/aquariums/african-lakes-rockscape-cichlids.webp' WHERE "slug" = 'african-lakes-biome-aquarium' AND "image_url" = 'assets/images/aquariums/african-lakes-biome.webp';
