-- CreateEnum
CREATE TYPE "AquarismoPlantGrowthForm" AS ENUM ('ROSETTE', 'STEM', 'EPIPHYTE', 'CARPET', 'FLOATING', 'MOSS');

-- CreateEnum
CREATE TYPE "AquarismoPlantPlacement" AS ENUM ('FOREGROUND', 'MIDGROUND', 'BACKGROUND', 'SURFACE');

-- CreateEnum
CREATE TYPE "AquarismoCo2Need" AS ENUM ('NOT_NEEDED', 'RECOMMENDED', 'REQUIRED');

-- CreateTable
CREATE TABLE "aquarismo_plants" (
    "id" UUID NOT NULL,
    "blog_id" UUID NOT NULL,
    "slug" VARCHAR(160) NOT NULL,
    "scientific_name" VARCHAR(160) NOT NULL,
    "botanical_family" VARCHAR(120),
    "water_type" "AquarismoWaterType" NOT NULL DEFAULT 'FRESH',
    "growth_form" "AquarismoPlantGrowthForm" NOT NULL,
    "placement" "AquarismoPlantPlacement" NOT NULL,
    "max_height_cm" DOUBLE PRECISION NOT NULL,
    "temp_min_c" DOUBLE PRECISION NOT NULL,
    "temp_max_c" DOUBLE PRECISION NOT NULL,
    "ph_min" DOUBLE PRECISION NOT NULL,
    "ph_max" DOUBLE PRECISION NOT NULL,
    "gh_min" INTEGER,
    "gh_max" INTEGER,
    "light" "AquarismoLevel" NOT NULL,
    "co2" "AquarismoCo2Need" NOT NULL,
    "growth_rate" "AquarismoLevel" NOT NULL,
    "difficulty" "AquarismoDifficulty" NOT NULL,
    "root_feeder" BOOLEAN NOT NULL DEFAULT false,
    "image_url" VARCHAR(255),
    "sources" TEXT[],
    "last_reviewed_at" TIMESTAMPTZ(6),
    "publication" "AquarismoPublication" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMPTZ(6),
    "views" INTEGER NOT NULL DEFAULT 0,
    "status" "Status" NOT NULL DEFAULT 'ACTIVE',
    "suspension_reason" TEXT,
    "suspended_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "aquarismo_plants_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "aquarismo_plant_translations" (
    "id" UUID NOT NULL,
    "plant_id" UUID NOT NULL,
    "locale" VARCHAR(10) NOT NULL,
    "common_name" VARCHAR(160) NOT NULL,
    "other_names" TEXT[],
    "region" VARCHAR(255),
    "description" TEXT NOT NULL,
    "care_notes" TEXT,

    CONSTRAINT "aquarismo_plant_translations_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "aquarismo_plants_blog_id_publication_status_idx" ON "aquarismo_plants"("blog_id", "publication", "status");

-- CreateIndex
CREATE UNIQUE INDEX "aquarismo_plants_blog_id_slug_key" ON "aquarismo_plants"("blog_id", "slug");

-- CreateIndex
CREATE UNIQUE INDEX "aquarismo_plants_blog_id_scientific_name_key" ON "aquarismo_plants"("blog_id", "scientific_name");

-- CreateIndex
CREATE UNIQUE INDEX "aquarismo_plant_translations_plant_id_locale_key" ON "aquarismo_plant_translations"("plant_id", "locale");

-- AddForeignKey
ALTER TABLE "aquarismo_plant_translations" ADD CONSTRAINT "aquarismo_plant_translations_plant_id_fkey" FOREIGN KEY ("plant_id") REFERENCES "aquarismo_plants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

