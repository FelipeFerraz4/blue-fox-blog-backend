-- Novos tipos de equipamento: fertilizante e hardscape (rochas e troncos).
-- Os valores só são usados na migration seguinte e no seed, depois deste commit.
ALTER TYPE "AquarismoEquipmentType" ADD VALUE IF NOT EXISTS 'FERTILIZER';
ALTER TYPE "AquarismoEquipmentType" ADD VALUE IF NOT EXISTS 'HARDSCAPE';
