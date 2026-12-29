-- Hardscape separado em duas fichas (rochas e tronco; as novas entram pelo seed).
-- Só apaga a ficha única se ainda não estiver no ar (publicada nunca é removida por migration);
-- as traduções saem em cascata.
DELETE FROM "aquarismo_equipment"
WHERE "slug" = 'hardscape'
  AND "publication" <> 'PUBLISHED';
