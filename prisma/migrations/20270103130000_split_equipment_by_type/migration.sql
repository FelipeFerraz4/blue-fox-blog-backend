-- Equipamentos separados por tipo: uma ficha para cada tipo de filtro, de CO₂, de fertilizante, de bomba e de fundo
-- (as novas fichas entram pelo seed). Aqui saem as fichas genéricas antigas e a bomba de circulação perde a parte de aeração.

-- Fichas genéricas substituídas. Só apaga se ainda não estiver no ar (publicada nunca é removida por migration);
-- as traduções saem em cascata.
DELETE FROM "aquarismo_equipment"
WHERE "slug" IN ('filtro', 'co2-e-fertilizacao', 'substrato-e-hardscape')
  AND "publication" <> 'PUBLISHED';

-- Bomba de circulação: só troca o texto se o nome ainda for o do seed (não sobrescreve edição feita no painel).
UPDATE "aquarismo_equipment_translations" SET
  "name" = $q$Bomba de circulação$q$,
  "description" = $q$Bomba pequena e submersa (powerhead) que só movimenta a água, para espalhar calor, oxigênio e nutrientes por todo o aquário.$q$,
  "sizing_note" = $q$A circulação total (filtro + bombas) fica entre 5 e 10 vezes o volume por hora. Só acrescente uma bomba se o filtro sozinho não chegar a isso ou deixar cantos parados.$q$,
  "how_it_works" = $q$A bomba de circulação (powerhead) puxa a água por uma grade e a lança de volta por um bocal, sem passar por material filtrante. Ela só cria correnteza. Isso espalha calor, oxigênio e nutrientes e evita cantos parados, onde a sujeira se acumula.
Em aquários grandes ou compridos, ou com muito hardscape, o filtro sozinho nem sempre alcança todos os cantos. A bomba resolve isso e também ajuda a distribuir o CO₂ nos aquários plantados.$q$,
  "types" = $q$Bomba de circulação simples: presa ao vidro por ventosas, com vazão fixa. É a mais comum e barata.
Bomba com vazão regulável ou com suporte articulado: deixa ajustar a força e a direção da correnteza para peixes de natação lenta.
Bomba de ondas (wavemaker): alterna ou varia o fluxo e é mais usada em aquários marinhos, que têm mais fluxo e peixes e corais que o pedem.
Faixa de vazão: vai de uns 300 L/h, nas pequenas, a mais de 3.000 L/h, nas grandes. Em aquário doce de comunidade, costuma bastar uma bomba pequena.$q$,
  "how_to_use" = $q$Some a vazão do filtro e da bomba e confira se o total fica entre 5 e 10 vezes o volume do aquário por hora.
Posicione a bomba do lado oposto à saída do filtro, apontada para o canto onde a água fica parada.
Ajuste a direção e a força para que a correnteza não empurre peixes de natação lenta, como o Betta.
Com camarões ou peixes muito pequenos, proteja a entrada com uma esponja ou uma grade fina para que não sejam sugados.
Limpe a hélice e a grade de proteção a cada poucos meses, porque o limo reduz a vazão.$q$
WHERE "locale" = 'pt-BR' AND "name" = $q$Bomba de circulação e aeração$q$
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'bomba-de-circulacao');

UPDATE "aquarismo_equipment_translations" SET
  "name" = $q$Circulation pump$q$,
  "description" = $q$A small submersible pump (powerhead) that only moves the water, spreading heat, oxygen and nutrients through the whole tank.$q$,
  "sizing_note" = $q$Total circulation (filter + pumps) is between 5 and 10 times the tank volume per hour. Only add a pump if the filter alone falls short or leaves dead corners.$q$,
  "how_it_works" = $q$The circulation pump (powerhead) pulls water through a grille and throws it back out of a nozzle, without passing it through filter media. It only creates current. This spreads heat, oxygen and nutrients and avoids dead corners, where dirt builds up.
In large or long tanks, or with a lot of hardscape, the filter alone does not always reach every corner. A pump fixes that and also helps distribute CO₂ in planted tanks.$q$,
  "types" = $q$Simple circulation pump: fixed to the glass with suction cups, with a fixed flow. It is the most common and cheapest.
Pump with adjustable flow or an articulated mount: lets you tune the strength and direction of the current for slow swimmers.
Wavemaker: alternates or varies the flow and is mostly used in marine tanks, whose fish and corals call for more flow.
Flow range: from about 300 L/h in small pumps to over 3,000 L/h in large ones. In a freshwater community tank, one small pump is usually enough.$q$,
  "how_to_use" = $q$Add the flow of the filter and the pump and check that the total is between 5 and 10 times the tank volume per hour.
Place the pump on the side opposite the filter outlet, aimed at the corner where the water sits still.
Adjust the direction and strength so the current does not push slow swimmers such as the Betta.
With shrimp or very small fish, cover the intake with a sponge or a fine grille so they are not sucked in.
Clean the impeller and the guard every few months, because slime reduces the flow.$q$
WHERE "locale" = 'en' AND "name" = $q$Circulation pump and aeration$q$
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'bomba-de-circulacao');

UPDATE "aquarismo_equipment_translations" SET
  "name" = $q$Bomba de circulación$q$,
  "description" = $q$Bomba pequeña y sumergible (powerhead) que solo mueve el agua, para repartir calor, oxígeno y nutrientes por todo el acuario.$q$,
  "sizing_note" = $q$La circulación total (filtro + bombas) queda entre 5 y 10 veces el volumen por hora. Añade una bomba solo si el filtro solo no llega a eso o deja rincones estancados.$q$,
  "how_it_works" = $q$La bomba de circulación (powerhead) toma el agua por una rejilla y la lanza de vuelta por una boquilla, sin pasarla por material filtrante. Solo crea corriente. Eso reparte calor, oxígeno y nutrientes y evita rincones estancados, donde se acumula la suciedad.
En acuarios grandes o largos, o con mucho hardscape, el filtro solo no siempre llega a todos los rincones. La bomba lo resuelve y también ayuda a distribuir el CO₂ en los acuarios plantados.$q$,
  "types" = $q$Bomba de circulación simple: sujeta al vidrio con ventosas, con caudal fijo. Es la más común y barata.
Bomba con caudal regulable o con soporte articulado: permite ajustar la fuerza y la dirección de la corriente para peces de nado lento.
Bomba de olas (wavemaker): alterna o varía el flujo y se usa sobre todo en acuarios marinos, cuyos peces y corales piden más flujo.
Rango de caudal: va desde unos 300 L/h, en las pequeñas, hasta más de 3.000 L/h, en las grandes. En un acuario de agua dulce de comunidad suele bastar una bomba pequeña.$q$,
  "how_to_use" = $q$Suma el caudal del filtro y de la bomba y comprueba que el total quede entre 5 y 10 veces el volumen del acuario por hora.
Coloca la bomba en el lado opuesto a la salida del filtro, apuntando al rincón donde el agua queda estancada.
Ajusta la dirección y la fuerza para que la corriente no empuje a peces de nado lento, como el Betta.
Con camarones o peces muy pequeños, protege la entrada con una esponja o una rejilla fina para que no sean aspirados.
Limpia la hélice y la rejilla de protección cada pocos meses, porque el limo reduce el caudal.$q$
WHERE "locale" = 'es' AND "name" = $q$Bomba de circulación y aireación$q$
  AND "equipment_id" IN (SELECT "id" FROM "aquarismo_equipment" WHERE "slug" = 'bomba-de-circulacao');

