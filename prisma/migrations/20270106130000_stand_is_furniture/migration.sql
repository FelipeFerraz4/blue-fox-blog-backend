-- O móvel de suporte deixa de ser "Outro" e passa a ser do tipo móvel (só se ainda estiver como o seed deixou).
UPDATE "aquarismo_equipment" SET "type" = 'FURNITURE'
WHERE "slug" = 'movel-de-suporte' AND "type" = 'OTHER';
