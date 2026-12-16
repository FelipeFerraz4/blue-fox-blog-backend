import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, IsIn, IsOptional, Matches } from 'class-validator';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Evento de métrica enviado pelo assistente. PDF não entra aqui: só o servidor o registra. */
export class AssemblyEventDto {
  @ApiProperty({ enum: ['STARTED', 'COMPLETED'] })
  @IsIn(['STARTED', 'COMPLETED'])
  type: 'STARTED' | 'COMPLETED';

  @ApiPropertyOptional({ example: 'amazonia' })
  @IsOptional()
  @Matches(SLUG, { message: 'biomeSlug must be a slug' })
  biomeSlug?: string;

  @ApiPropertyOptional({ type: [String], example: ['paracheirodon-innesi'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @Matches(SLUG, { each: true, message: 'each species slug must be a slug' })
  speciesSlugs?: string[];
}
