-- Foto de produto do sump no lugar da cena antiga. Só troca onde a imagem ainda é a do seed.
UPDATE "aquarismo_equipment" SET "image_url" = 'assets/images/equipment/filtro-sump.webp'
WHERE "slug" = 'filtro-sump' AND "image_url" = 'assets/images/equipment/sump-filter1.webp';
