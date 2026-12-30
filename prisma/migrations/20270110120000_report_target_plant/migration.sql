-- Relatos de erro também valem para fichas de plantas.
ALTER TYPE "ReportTargetType" ADD VALUE IF NOT EXISTS 'PLANT';
