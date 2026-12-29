-- Dureza de carbonato (KH) do bioma, em °dKH: faixa de referência para o aquário (opcional).
ALTER TABLE "aquarismo_biomes" ADD COLUMN "kh_min" INTEGER, ADD COLUMN "kh_max" INTEGER;

-- Lagos africanos: KH alto e estável sustenta o pH de 7,7 a 8,6 (lagos Malawi e Tanganica).
-- Só preenche se ainda estiver vazio (não mexe em valor definido no painel).
UPDATE "aquarismo_biomes" SET "kh_min" = 6, "kh_max" = 10
WHERE "slug" = 'lagos-africanos' AND "kh_min" IS NULL AND "kh_max" IS NULL;
