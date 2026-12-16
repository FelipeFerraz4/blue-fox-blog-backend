-- CreateEnum
CREATE TYPE "AquarismoAssemblyEventType" AS ENUM ('STARTED', 'COMPLETED', 'PDF');

-- CreateTable
CREATE TABLE "aquarismo_assembly_events" (
    "id" UUID NOT NULL,
    "blog_id" UUID NOT NULL,
    "type" "AquarismoAssemblyEventType" NOT NULL,
    "biome_slug" VARCHAR(120),
    "species_slugs" TEXT[],
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "aquarismo_assembly_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "aquarismo_assembly_events_blog_id_type_created_at_idx" ON "aquarismo_assembly_events"("blog_id", "type", "created_at");
