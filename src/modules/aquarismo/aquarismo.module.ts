import { Module } from '@nestjs/common';
import { AssemblyController } from './assembly/assembly.controller';
import { AssemblyEventsService } from './assembly/assembly-events.service';
import { AssemblyEventRateLimiter, AssemblyRateLimiter } from './assembly/assembly-rate-limiter';
import { AssemblyService } from './assembly/assembly.service';
import { GotenbergClient } from './assembly/pdf/gotenberg.client';
import { BiomesController } from './biomes/biomes.controller';
import { BiomesService } from './biomes/biomes.service';
import { CompatibilityController } from './compatibility/compatibility.controller';
import { CompatibilityService } from './compatibility/compatibility.service';
import { EquipmentController } from './equipment/equipment.controller';
import { EquipmentService } from './equipment/equipment.service';
import { FamiliesController } from './families/families.controller';
import { FamiliesService } from './families/families.service';
import { PlantsController } from './plants/plants.controller';
import { PlantsService } from './plants/plants.service';
import { SpeciesController } from './species/species.controller';
import { SpeciesService } from './species/species.service';

/**
 * Domínio Aquarismo (catálogo de espécies, plantas, famílias, biomas, equipamentos e compatibilidade).
 * Isolado para poder virar microserviço: não importa módulos de posts/comments, e a ligação com
 * artigos é só por slug (ex.: `guideSlug` dos equipamentos). Rotas em `v1/aquarismo/*`.
 */
@Module({
  controllers: [SpeciesController, FamiliesController, BiomesController, EquipmentController, PlantsController, CompatibilityController, AssemblyController],
  providers: [SpeciesService, FamiliesService, BiomesService, EquipmentService, PlantsService, CompatibilityService, AssemblyService, AssemblyRateLimiter, AssemblyEventRateLimiter, AssemblyEventsService, GotenbergClient],
})
export class AquarismoModule {}
