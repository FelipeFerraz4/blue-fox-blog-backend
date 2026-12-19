-- AlterTable
ALTER TABLE "aquarismo_species" ADD COLUMN     "published_at" TIMESTAMPTZ(6),
ADD COLUMN     "views" INTEGER NOT NULL DEFAULT 0;

-- Fichas já publicadas: a última alteração é a melhor aproximação da data de publicação.
UPDATE "aquarismo_species" SET "published_at" = "updated_at" WHERE "publication" = 'PUBLISHED';
