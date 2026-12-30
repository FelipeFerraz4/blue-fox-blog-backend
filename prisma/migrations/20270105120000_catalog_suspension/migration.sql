-- Suspensão de fichas do catálogo: o motivo e a data ficam na própria ficha (status SUSPENDED já existe).
ALTER TABLE "aquarismo_species"   ADD COLUMN "suspension_reason" TEXT, ADD COLUMN "suspended_at" TIMESTAMPTZ(6);
ALTER TABLE "aquarismo_biomes"    ADD COLUMN "suspension_reason" TEXT, ADD COLUMN "suspended_at" TIMESTAMPTZ(6);
ALTER TABLE "aquarismo_equipment" ADD COLUMN "suspension_reason" TEXT, ADD COLUMN "suspended_at" TIMESTAMPTZ(6);
