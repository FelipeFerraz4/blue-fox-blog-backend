-- Novo tipo de equipamento: móvel (suporte do aquário). O valor só é usado na migration seguinte e no seed.
ALTER TYPE "AquarismoEquipmentType" ADD VALUE IF NOT EXISTS 'FURNITURE';
