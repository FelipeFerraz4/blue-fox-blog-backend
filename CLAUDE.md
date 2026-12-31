# Blue Fox Blog Backend — Contexto para IA

API REST multi-tenant que serve os blogs do ecossistema (hoje o principal consumidor é o **blue-fox-aquarismo**). Substitui um backend legado em Spring Boot, por isso alguns comentários citam classes Java.

- **Stack**: NestJS 10, Prisma 5 (Postgres 16), Passport JWT + `jwks-rsa` (Keycloak), Swagger, Terminus, Winston com rotação diária.
- **Porta**: 8081 (em dev, 8082 pelo `.env.dev`: a 8081 local é do Keycloak) · prefixo global `/api` · Swagger em `/api/docs` (desligado em prod via `SWAGGER_ENABLED=false`) · health em `/api/health`.
- **Produção**: `https://blog-api.bluefoxglobalgroup.com` · containers `blue-fox-blog-back-api` / `blue-fox-blog-back-db`.

## Estrutura

```
src/
├── main.ts                 # bootstrap: cookie-parser, CORS (origin: true), ValidationPipe, Swagger, polyfill BigInt→JSON
├── app.module.ts           # guards/filtros/interceptors globais + TenantMiddleware em todas as rotas
├── config/env.config.ts    # validação de env e montagem do DATABASE_URL
├── common/                 # http-exception.filter, action-audit-log.interceptor, logger Winston, DTOs de erro/status
├── prisma/                 # PrismaService/PrismaModule (global)
└── modules/
    ├── auth/               # jwt.strategy, jwt-auth.guard, roles.guard, @Public, @Roles, @CurrentUser
    ├── tenant/             # TenantContext (AsyncLocalStorage) + TenantMiddleware
    ├── blogs/ authors/ categories/ posts/ comments/   # domínio (controller, service, module, dto/)
    ├── aquarismo/          # catálogo do Aquarismo: species/ plants/ families/ biomes/ equipment/ compatibility/ + common/
    ├── reports/            # relatos de erro dos leitores (POST público com limite por IP; fila para editores)
    ├── dashboard/          # GET v1/dashboard/stats: números do painel admin (posts, catálogo, relatos e uso da ferramenta "Monte seu aquário")
    ├── aquarismo/assembly/ # ferramenta "Monte seu aquário": POST v1/aquarismo/assembly/review (revisão do projeto), /pdf (ficha técnica via Gotenberg, limite por IP) e /events (métricas de uso STARTED/COMPLETED, sem dados pessoais, limite por IP; o PDF é contado pelo servidor); motor puro em assembly.rule.ts (em projeto plantado sugere até 2 plantas por posição do catálogo de plantas, só low tech, que aceitam a água em comum, a altura do aquário e, havendo peixe que come plantas, só epífitas: `suggestPlants`), textos em assembly.messages.ts, PDF em pdf/
    ├── features/           # interruptores de funcionalidades: GET v1/features (público), PUT v1/features/:key (editor); chaves em features.constants.ts
    └── health/
prisma/schema/*.prisma      # base, blog, author, category, post, comment, aquarismo-* (prismaSchemaFolder)
prisma/seeds/*.ts + seed.ts # seeds de blogs, autores, categorias, posts e catálogo do Aquarismo (aquarismo.seed.ts + aquarismo-fish.data.ts: 20 espécies, 8 famílias; aquarismo-equipment.data.ts: equipamentos separados por tipo; tudo REVIEWED)
logs/YYYY-MM-DD/            # app.log, error.log, actions.log (gerado em runtime)
```

## Regras que a IA precisa respeitar

1. **Multi-tenancy é obrigatório.** O tenant vem do header `X-Blog-ID` (ou do cookie `blog_id`), precisa ser UUID e cai em `DEFAULT_TENANT_ID` (`77e2c400-…5566`) quando ausente. **Toda** query Prisma de domínio deve filtrar por `blogId: TenantContext.getTenantId()` e toda criação deve gravar esse `blogId`. Siga o padrão de `categories.service.ts`.
2. **Auth fechada por padrão.** `JwtAuthGuard` e `RolesGuard` são `APP_GUARD`. Leitura pública usa `@Public()`; escrita usa `@Roles(...)` + `@ApiBearerAuth('JWT-auth')`.
3. **Roles**: use só as constantes de `modules/auth/roles.constants.ts` (`KeycloakRole`), que espelham o realm do [blue-fox-iam](../../blue-fox-iam/CLAUDE.md). Padrão: escrita → `ADMIN, AQUARIUM_ADMIN, AQUARIUM_EDITOR`; exclusão (soft/hard) → `ADMIN, AQUARIUM_ADMIN`. O `jwt.strategy` também aceita a forma sem `ROLE_`, para compatibilidade.
4. **Soft delete via `Status`** (`ACTIVE | INACTIVE | SUSPENDED | PENDING | DELETED`): `DELETE /:id` muda o status e `DELETE /hard/:id` remove de fato (só `ROLE_ADMIN` / `ROLE_AQUARIUM_ADMIN`). `PATCH /:id/status` usa o `UpdateStatusDto` comum.
5. **Rotas versionadas**: controllers em `v1/<recurso>`. Declare rotas estáticas (`latest`, `slug/:slug`, `all`) **antes** de `:id`, porque o `ParseUUIDPipe` rejeita as outras.
6. **Swagger em inglês**: todo endpoint novo leva `@ApiTags`, `@ApiOperation` e `@ApiResponse`.
7. `views`/`likes` são `BigInt` no Prisma; o polyfill do `main.ts` os serializa como number.
8. Mudou um schema? Gere uma migration (`npx prisma migrate dev --name <nome>`) e versione a pasta em `prisma/migrations/`.
9. **Rascunhos nunca são públicos.** Visitante anônimo (ou usuário sem papel de conteúdo) só recebe posts `published = true` **e** `status = ACTIVE`; o resto responde 404 (por slug/id/recomendados) ou não é listado (`/posts`, `/posts/all`, `/posts/status/:status`). Quem tem `ROLE_ADMIN`, `ROLE_AQUARIUM_ADMIN` ou `ROLE_AQUARIUM_EDITOR` enxerga tudo nessas mesmas rotas: elas aceitam token opcional e o controller repassa `canSeeUnpublished(user)` (`modules/auth/content-visibility.ts`) ao serviço. Operações internas (criar, atualizar, status, remover) chamam `findById(id, true)`. Contagem de views ignora rascunhos. Categorias e autores seguem a regra com `canSeeInactive` (anônimo só vê `ACTIVE`).
10. **Publicar um post**: `PUT /api/v1/posts/:id` com `{"published": true}` (papel de editor/admin); isso preenche `publishedAt`. O seed usa `update: {}`, então **nunca** altera posts já existentes no banco.
11. **Rotas fixas antes de `:id`** no mesmo controller (`all`, `status/:status`...), senão o `ParseUUIDPipe` as captura e responde 400. Há testes HTTP em `posts.controller.spec.ts` cobrindo isso.

12. **Domínio Aquarismo (`modules/aquarismo/`, rotas `v1/aquarismo/*`)**: isolado para poder virar microserviço. Tabelas `aquarismo_*`, arquivos `prisma/schema/aquarismo-*.prisma`; os modelos têm `blogId` (filtrado em toda query, regra 1) mas **sem FK** para `Blog`/`Post`. Não importe `posts`/`comments` aqui; ligação com artigos só por slug (`guideSlug`).
    - **Traduções**: textos ficam em tabelas `*Translation` (uma linha por `locale`). Idiomas ativos em `common/locale.ts` (`SUPPORTED_LOCALES`, padrão `pt-BR`). A resposta usa `?lang=` ou `Accept-Language` (`@RequestLocale()`) e cai no pt-BR quando falta tradução. Criar uma entidade exige a tradução pt-BR.
    - **Publicação**: `publication` (`DRAFT | REVIEWED | PUBLISHED`) é separado do `status` (soft delete). O público só vê `PUBLISHED` + `ACTIVE` (`visibilityWhere`/`isVisible` em `common/catalog.utils.ts`); editores e admins veem tudo menos `DELETED`.
    - **Compatibilidade**: a regra fica **só** em `compatibility/compatibility.rule.ts` (função pura, limiares em `COMPATIBILITY_THRESHOLDS`) e responde `COMPATIBLE | ATTENTION | INCOMPATIBLE` com os motivos no idioma pedido. Exceções manuais por par em `aquarismo_species_compatibility`. `GET v1/aquarismo/compatibility?species=a,b:female,c` (sufixo `:male`/`:female` opcional; repetir uma entrada = mais de um indivíduo). Espécies com comportamento por sexo usam `maleTemperament` + `conspecificAggression`: sem sexo informado, vale **macho** (o caso mais restritivo). Ex.: Betta macho é incompatível com outros peixes e com outros bettas; fêmeas convivem com atenção (inclusive em grupo).
    - **Plantas** (`plants/`, rotas `v1/aquarismo/plants`): ficha de planta aquática no mesmo molde da de peixe (`AquarismoPlant` + `AquarismoPlantTranslation`, publicação, suspensão, visualizações, `sources`, `lastReviewedAt`), sem família nem bioma. Campos próprios: forma de crescimento (`growthForm`), posição (`placement`), altura, luz, CO₂ (`NOT_NEEDED | RECOMMENDED | REQUIRED`), ritmo de crescimento, dificuldade e se come pelas raízes. Filtros da lista: `lowTech` (sem CO₂ e luz até média), `light` (até esse nível), `placement`, `growthForm`, `difficulty`, `temperature`, `ph`, `q`. O seed (`aquarismo-plants.data.ts`, 13 plantas) entra como REVIEWED, com `update: {}`.
    - **Equipamentos**: uma ficha por tipo (um filtro de esponja, um canister, um hang-on...; CO₂ pressurizado e líquido; fertilizante líquido e de raiz; bomba de circulação e de ar; substrato, rochas e tronco), nunca uma ficha genérica que junte tipos diferentes. Tipo novo de filtro = entrada em `aquarismo-equipment.data.ts` (faixa de volume em `minVolumeL`/`maxVolumeL`). A ferramenta "Monte seu aquário" só lista `FILTER, HEATER, LIGHTING, TEST_KIT, PUMP, FURNITURE, OTHER` e junta vários filtros do mesmo volume num único item "Filtro" com as opções (`SHOPPING_TYPES` em `assembly.rule.ts`).
    - **Suspensão**: `PATCH :id/suspend` (corpo `{ reason }`, 5 a 500 caracteres) e `PATCH :id/reactivate` em espécies, biomas e equipamentos. Põe `status = SUSPENDED` e guarda `suspensionReason`/`suspendedAt` (só editores veem); a situação editorial (`publication`) não muda, então reativar devolve a ficha como estava. O público não vê suspensas (a regra `ACTIVE` de `visibilityWhere`), e o painel `/admin` as tira das contagens que pedem ação. `PATCH :id/status` com outro status limpa o motivo.
    - **Seed**: o deploy roda `prisma db seed`; o catálogo entra como `REVIEWED` (não público) e com `update: {}`. Um editor publica pela API depois da conferência dos dados.

13. **Relatos (`modules/reports/`)**: `POST v1/reports` é público e **privado** (nunca devolve dados; só editores listam). Proteções: limite de 5 relatos por IP a cada 10 min (`ReportRateLimiter`, em memória; o IP é o último item do `X-Forwarded-For`, posto pelo nginx) e campo-isca `website` (preenchido = responde sucesso sem gravar). O alvo é `targetType` + `targetSlug`, sem FK, para valer para posts, espécies, biomas, equipamentos e páginas. `PATCH v1/reports/:id` muda status/nota interna (`resolvedAt` acompanha); `DELETE` (admin) apaga de vez, para pedidos de exclusão de e-mail (LGPD).

14. **Idiomas da API (`common/i18n/locale.ts`)**: `SUPPORTED_LOCALES` (pt-BR padrão, en) e `@RequestLocale()` (`?lang=` → `Accept-Language` → pt-BR) valem para posts e para o catálogo (o `aquarismo/common/locale.ts` só reexporta). **Posts e categorias**: o registro principal é pt-BR; outros idiomas ficam em `post_translations` (título/descrição) e `category_translations` (nome). As leituras de posts respondem no idioma pedido (com `locale` servido e `translations` para o painel); a busca procura também nas traduções; `POST`/`PUT` aceitam `translations: [{ locale, title, description }]`. O texto dos artigos em inglês fica no front.

## Algoritmos de posts

- **Relevância**: `views*0.5 + likes*2 + comments*3 - diasDesdePublicacao*0.1` (`GET v1/posts/most-relevance`).
- **Próximos posts**: até 6, por categoria e cronologia, com fallback (`GET v1/posts/next-posts/:slug`).
- **Recomendados**: relação M:N manual em `post_recommendations` (`GET v1/posts/recommended-posts/:slug`).
- Contagem de views pública: `PATCH v1/posts/views/:slug`.

## Comandos

```bash
npm run start:dev                 # watch, porta do PORT (dev: 8082)
npm run prisma:generate           # gera o client
npx prisma migrate dev --name x   # nova migration (dev)
npm run prisma:migrate            # migrate deploy (prod)
npm run prisma:seed
npm test                          # unit (src/**/*.spec.ts)
npm run test:e2e

# Docker (requer: docker network create infra-net)
docker compose -f docker-compose.yml -f docker-compose.dev.yml --env-file .env.dev up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod up -d --build
```

Env principais: `DATABASE_URL`, `KEYCLOAK_ISSUER_URI`, `PORT`, `SWAGGER_ENABLED`, `LOG_LEVEL`.

## 🔄 CI/CD & Deploy na VPS
- **Workflow:** `.github/workflows/quality-gate.yml`
- **Quality Gate:** Roda em push/PR nas branches `develop` e `main` (Audit, Prisma generate, Testes Jest e Build NestJS).
- **Deploy Automático:** Ao fazer merge/push na branch `main`, se o Quality Gate passar com sucesso, conecta via SSH na VPS com o usuário `deployer`, atualiza o código e executa `docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env.prod up -d --build`.
