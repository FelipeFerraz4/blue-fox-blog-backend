import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiParam, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { UpdateStatusDto } from '../../../common/dto/update-status.dto';
import { SuspendDto } from '../common/dto/suspend.dto';
import { canSeeUnpublished } from '../../auth/content-visibility';
import { CurrentUser } from '../../auth/current-user.decorator';
import { KeycloakUser } from '../../auth/jwt.strategy';
import { Public } from '../../auth/public.decorator';
import { KeycloakRole } from '../../auth/roles.constants';
import { Roles } from '../../auth/roles.decorator';
import { RequestLocale, SUPPORTED_LOCALES, SupportedLocale } from '../common/locale';
import { CreatePlantDto, PlantQueryDto, UpdatePlantDto } from './dto/plants.dto';
import { PlantsService } from './plants.service';

const WRITE_ROLES = [KeycloakRole.ADMIN, KeycloakRole.AQUARIUM_ADMIN, KeycloakRole.AQUARIUM_EDITOR];
const DELETE_ROLES = [KeycloakRole.ADMIN, KeycloakRole.AQUARIUM_ADMIN];

@ApiTags('Aquarismo - Plants')
@Controller('v1/aquarismo/plants')
export class PlantsController {
  constructor(private readonly plants: PlantsService) {}

  @Get()
  @Public()
  @ApiOperation({
    summary: 'List plant with filters',
    description: 'Published plant for visitors; editors and admins also see drafts. Filters can be combined.',
  })
  @ApiResponse({ status: 200, description: 'Plant found' })
  findAll(@Query() query: PlantQueryDto, @RequestLocale() locale: SupportedLocale, @CurrentUser() user: KeycloakUser | null) {
    return this.plants.findAll(query, locale, canSeeUnpublished(user));
  }

  @Get('slug/:slug')
  @Public()
  @ApiOperation({ summary: 'Find plant by slug' })
  @ApiParam({ name: 'slug', example: 'anubias-barteri-nana' })
  @ApiQuery({ name: 'lang', required: false, enum: SUPPORTED_LOCALES })
  @ApiResponse({ status: 200, description: 'Plant found' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  findBySlug(@Param('slug') slug: string, @RequestLocale() locale: SupportedLocale, @CurrentUser() user: KeycloakUser | null) {
    return this.plants.findBySlug(slug, locale, canSeeUnpublished(user));
  }

  @Patch('views/:slug')
  @Public()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Increment plant views by slug (public)' })
  @ApiParam({ name: 'slug', example: 'anubias-barteri-nana' })
  @ApiResponse({ status: 204, description: 'View counted' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  incrementViews(@Param('slug') slug: string) {
    return this.plants.incrementViews(slug);
  }

  @Get(':id')
  @Public()
  @ApiOperation({ summary: 'Find plant by id' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiQuery({ name: 'lang', required: false, enum: SUPPORTED_LOCALES })
  @ApiResponse({ status: 200, description: 'Plant found' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  findById(
    @Param('id', ParseUUIDPipe) id: string,
    @RequestLocale() locale: SupportedLocale,
    @CurrentUser() user: KeycloakUser | null,
  ) {
    return this.plants.findById(id, locale, canSeeUnpublished(user));
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @Roles(...WRITE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Create a plant', description: 'Requires the default locale (pt-BR) translation' })
  @ApiResponse({ status: 201, description: 'Plant created' })
  @ApiResponse({ status: 400, description: 'Invalid data or missing default translation' })
  @ApiResponse({ status: 409, description: 'Slug or scientific name already in use' })
  create(@Body() dto: CreatePlantDto, @RequestLocale() locale: SupportedLocale) {
    return this.plants.create(dto, locale);
  }

  @Put(':id')
  @Roles(...WRITE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update a plant', description: 'Partial update; translations are upserted per locale' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiResponse({ status: 200, description: 'Plant updated' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  @ApiResponse({ status: 409, description: 'Slug or scientific name already in use' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdatePlantDto, @RequestLocale() locale: SupportedLocale) {
    return this.plants.update(id, dto, locale);
  }

  @Patch(':id/status')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(...WRITE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Update plant status' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiResponse({ status: 204, description: 'Status updated' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  updateStatus(@Param('id', ParseUUIDPipe) id: string, @Body() dto: UpdateStatusDto) {
    return this.plants.updateStatus(id, dto.status);
  }

  @Delete('hard/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(...DELETE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Permanently delete a plant' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiResponse({ status: 204, description: 'Plant deleted' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  hardDelete(@Param('id', ParseUUIDPipe) id: string) {
    return this.plants.hardDelete(id);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(...DELETE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Soft delete a plant (status DELETED)' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiResponse({ status: 204, description: 'Plant deleted' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  softDelete(@Param('id', ParseUUIDPipe) id: string) {
    return this.plants.softDelete(id);
  }

  @Patch(':id/suspend')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(...WRITE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Suspend plant (hidden from the public, kept with the reason)' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiResponse({ status: 204, description: 'Suspended' })
  @ApiResponse({ status: 400, description: 'Missing or too short reason' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  suspend(@Param('id', ParseUUIDPipe) id: string, @Body() dto: SuspendDto) {
    return this.plants.suspend(id, dto.reason);
  }

  @Patch(':id/reactivate')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Roles(...WRITE_ROLES)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Reactivate a suspended plant' })
  @ApiParam({ name: 'id', description: 'Plant id (UUID)' })
  @ApiResponse({ status: 204, description: 'Reactivated' })
  @ApiResponse({ status: 404, description: 'Plant not found' })
  reactivate(@Param('id', ParseUUIDPipe) id: string) {
    return this.plants.reactivate(id);
  }
}
