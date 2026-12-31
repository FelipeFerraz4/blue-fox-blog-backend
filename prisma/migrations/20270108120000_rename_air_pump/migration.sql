-- Bomba de ar passa a se chamar só pelo compressor (a pedra porosa é um acessório).
-- Só troca o nome que ainda é o do seed, sem sobrescrever edição do painel.
UPDATE "aquarismo_equipment_translations" SET "name" = $q$Bomba de ar (compressor)$q$
WHERE "locale" = 'pt-BR' AND "name" = $q$Bomba de ar (compressor) e pedra porosa$q$
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'bomba-de-ar');

UPDATE "aquarismo_equipment_translations" SET "name" = $q$Air pump (compressor)$q$
WHERE "locale" = 'en' AND "name" = $q$Air pump (compressor) and air stone$q$
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'bomba-de-ar');

UPDATE "aquarismo_equipment_translations" SET "name" = $q$Bomba de aire (compresor)$q$
WHERE "locale" = 'es' AND "name" = $q$Bomba de aire (compresor) y piedra difusora$q$
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'bomba-de-ar');
