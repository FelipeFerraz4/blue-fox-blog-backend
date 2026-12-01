import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { canSeeUnpublished } from '../../auth/content-visibility';
import { CurrentUser } from '../../auth/current-user.decorator';
import { KeycloakUser } from '../../auth/jwt.strategy';
import { Public } from '../../auth/public.decorator';
import { RequestLocale, SupportedLocale } from '../common/locale';
import { AssemblyService } from './assembly.service';
import { AssemblyInputDto } from './dto/assembly.dto';

@ApiTags('Aquarismo - Assembly')
@Controller('v1/aquarismo/assembly')
export class AssemblyController {
  constructor(private readonly assembly: AssemblyService) {}

  @Post('review')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Review an aquarium project',
    description:
      'Takes the chosen species (with counts), the volume or dimensions and the options, and returns the review: alerts ' +
      '(compatibility, volume, length, group size, stocking, parameters), common water parameters, sized equipment, ' +
      'shopping list, cycling and stocking schedule and supporting articles. Scope: freshwater, low tech, hobby.',
  })
  @ApiResponse({ status: 200, description: 'Review of the project' })
  @ApiResponse({ status: 400, description: 'Invalid project' })
  @ApiResponse({ status: 404, description: 'A species or the biome was not found (or is not published)' })
  review(@Body() dto: AssemblyInputDto, @RequestLocale() locale: SupportedLocale, @CurrentUser() user: KeycloakUser | null) {
    return this.assembly.review(dto, locale, canSeeUnpublished(user));
  }
}
