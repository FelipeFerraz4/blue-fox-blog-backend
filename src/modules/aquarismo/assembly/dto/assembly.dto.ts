import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsBoolean, IsIn, IsInt, IsNumber, IsOptional, Matches, Max, Min, ValidateNested } from 'class-validator';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class AssemblySpeciesDto {
  @ApiProperty({ example: 'paracheirodon-innesi' })
  @Matches(SLUG, { message: 'slug must be a slug' })
  slug: string;

  @ApiProperty({ example: 10, description: 'How many individuals of this species (and sex)' })
  @IsInt()
  @Min(1)
  @Max(200)
  count: number;

  @ApiPropertyOptional({ enum: ['male', 'female'], description: 'Only for species whose sexes behave differently (e.g. betta)' })
  @IsOptional()
  @IsIn(['male', 'female'])
  sex?: 'male' | 'female';
}

/**
 * Projeto de aquário vindo do assistente. Escopo atual: água doce, baixa tecnologia, hobby: não há campos para
 * isso porque são os únicos valores aceitos (salgada, criação e high tech entram na expansão).
 */
export class AssemblyInputDto {
  @ApiProperty({ type: [AssemblySpeciesDto], description: 'Species chosen with how many of each (1 to 12 entries)' })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => AssemblySpeciesDto)
  species: AssemblySpeciesDto[];

  @ApiPropertyOptional({ example: 100, description: 'Usable volume in litres. Without it, the volume of the dimensions (or the suggested minimum) is used' })
  @IsOptional()
  @IsNumber()
  @Min(5)
  @Max(5000)
  volumeL?: number;

  @ApiPropertyOptional({ example: 80, description: 'Tank length in cm' })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(500)
  lengthCm?: number;

  @ApiPropertyOptional({ example: 35 })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(500)
  widthCm?: number;

  @ApiPropertyOptional({ example: 40 })
  @IsOptional()
  @IsNumber()
  @Min(10)
  @Max(500)
  heightCm?: number;

  @ApiPropertyOptional({ default: false, description: 'Planted tank (low tech) instead of decorative' })
  @IsOptional()
  @IsBoolean()
  planted?: boolean;

  @ApiPropertyOptional({ example: 'amazonia', description: 'Biome the project is inspired by (optional)' })
  @IsOptional()
  @Matches(SLUG, { message: 'biomeSlug must be a slug' })
  biomeSlug?: string;
}
