import { Body, Controller, Get, Param, Put, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Request } from 'express';
import { Public } from '../auth/public.decorator';
import { KeycloakRole } from '../auth/roles.constants';
import { Roles } from '../auth/roles.decorator';
import { UpdateFeatureDto } from './dto/feature.dto';
import { FeaturesService } from './features.service';

@ApiTags('Features')
@Controller('v1/features')
export class FeaturesController {
  constructor(private readonly features: FeaturesService) {}

  @Get()
  @Public()
  @ApiOperation({ summary: 'Which site features are live', description: 'Public. Unknown or never-set features are off.' })
  @ApiResponse({ status: 200, description: 'Map of feature key to on/off' })
  findAll() {
    return this.features.findAll();
  }

  @Put(':key')
  @Roles(KeycloakRole.ADMIN, KeycloakRole.AQUARIUM_ADMIN, KeycloakRole.AQUARIUM_EDITOR)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Turn a feature on or off' })
  @ApiParam({ name: 'key', example: 'catalog' })
  @ApiResponse({ status: 200, description: 'Updated map of features' })
  @ApiResponse({ status: 400, description: 'Unknown feature' })
  set(@Param('key') key: string, @Body() dto: UpdateFeatureDto, @Req() req: Request & { user?: { sub?: string } }) {
    return this.features.set(key, dto.enabled, req.user?.sub);
  }
}
