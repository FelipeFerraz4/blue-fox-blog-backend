-- Kit de testes sem texto de dimensionamento: só preenche onde está vazio (não sobrescreve edição do painel).
UPDATE "aquarismo_equipment_translations" SET "sizing_note" = $q$Não depende do volume do aquário: um kit serve para qualquer tamanho. Escolha pelo que ele mede (amônia, nitrito, nitrato e pH) e pelo número de testes por embalagem. Teste todo dia durante a ciclagem e depois uma vez por semana.$q$
WHERE "locale" = 'pt-BR' AND "sizing_note" IS NULL
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'kit-de-testes');

UPDATE "aquarismo_equipment_translations" SET "sizing_note" = $q$It does not depend on the tank volume: one kit works for any size. Choose it by what it measures (ammonia, nitrite, nitrate and pH) and by the number of tests per pack. Test daily during cycling and then once a week.$q$
WHERE "locale" = 'en' AND "sizing_note" IS NULL
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'kit-de-testes');

UPDATE "aquarismo_equipment_translations" SET "sizing_note" = $q$No depende del volumen del acuario: un kit sirve para cualquier tamaño. Elígelo por lo que mide (amoníaco, nitrito, nitrato y pH) y por el número de pruebas por envase. Prueba a diario durante el ciclado y después una vez por semana.$q$
WHERE "locale" = 'es' AND "sizing_note" IS NULL
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'kit-de-testes');
