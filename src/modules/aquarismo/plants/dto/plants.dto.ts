import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import {
  AquarismoCo2Need,
  AquarismoDifficulty,
  AquarismoLevel,
  AquarismoPlantGrowthForm,
  AquarismoPlantPlacement,
  AquarismoPublication,
  AquarismoWaterType,
} from '@prisma/client';
import { LocaleQueryDto, ToBoolean } from '../../common/dto/catalog-query.dto';
import { SUPPORTED_LOCALES } from '../../common/locale';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class PlantTranslationDto {
  @ApiProperty({ enum: SUPPORTED_LOCALES, example: 'pt-BR' })
  @IsIn(SUPPORTED_LOCALES as unknown as string[])
  locale: string;

  @ApiProperty({ example: 'Anúbias' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  commonName: string;

  @ApiPropertyOptional({ type: [String], example: ['Anubias nana'] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  otherNames?: string[];

  @ApiPropertyOptional({ example: 'África Ocidental e Central' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  region?: string;

  @ApiProperty({ example: 'Planta resistente que se prende a pedras e troncos...' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  careNotes?: string;
}

export class CreatePlantDto {
  @ApiPropertyOptional({ description: 'Generated from the scientific name when omitted', example: 'anubias-barteri-nana' })
  @IsOptional()
  @Matches(SLUG, { message: 'slug must contain only lowercase letters, numbers and hyphens' })
  @MaxLength(160)
  slug?: string;

  @ApiProperty({ example: 'Anubias barteri var. nana' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  scientificName: string;

  @ApiPropertyOptional({ example: 'Araceae' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  botanicalFamily?: string;

  @ApiPropertyOptional({ enum: AquarismoWaterType, default: AquarismoWaterType.FRESH })
  @IsOptional()
  @IsEnum(AquarismoWaterType)
  waterType?: AquarismoWaterType;

  @ApiProperty({ enum: AquarismoPlantGrowthForm })
  @IsEnum(AquarismoPlantGrowthForm)
  growthForm: AquarismoPlantGrowthForm;

  @ApiProperty({ enum: AquarismoPlantPlacement })
  @IsEnum(AquarismoPlantPlacement)
  placement: AquarismoPlantPlacement;

  @ApiProperty({ example: 12, description: 'Adult height in the tank (cm)' })
  @IsNumber()
  @Min(0.5)
  @Max(300)
  maxHeightCm: number;

  @ApiProperty({ example: 22 })
  @IsNumber()
  tempMinC: number;

  @ApiProperty({ example: 28 })
  @IsNumber()
  tempMaxC: number;

  @ApiProperty({ example: 6 })
  @IsNumber()
  @Min(0)
  @Max(14)
  phMin: number;

  @ApiProperty({ example: 7.5 })
  @IsNumber()
  @Min(0)
  @Max(14)
  phMax: number;

  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @IsInt()
  @Min(0)
  ghMin?: number;

  @ApiPropertyOptional({ example: 15 })
  @IsOptional()
  @IsInt()
  @Min(0)
  ghMax?: number;

  @ApiProperty({ enum: AquarismoLevel, description: 'Light the plant needs' })
  @IsEnum(AquarismoLevel)
  light: AquarismoLevel;

  @ApiProperty({ enum: AquarismoCo2Need })
  @IsEnum(AquarismoCo2Need)
  co2: AquarismoCo2Need;

  @ApiProperty({ enum: AquarismoLevel, description: 'LOW = slow, HIGH = fast' })
  @IsEnum(AquarismoLevel)
  growthRate: AquarismoLevel;

  @ApiProperty({ enum: AquarismoDifficulty })
  @IsEnum(AquarismoDifficulty)
  difficulty: AquarismoDifficulty;

  @ApiPropertyOptional({ default: false, description: 'Feeds mainly through the roots (root tabs or nutrient substrate)' })
  @IsOptional()
  @IsBoolean()
  rootFeeder?: boolean;

  @ApiPropertyOptional({ example: 'assets/images/plants/anubias-barteri-nana.webp' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  imageUrl?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true })
  sources?: string[];

  @ApiPropertyOptional({ example: '2026-12-30T00:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  lastReviewedAt?: string;

  @ApiPropertyOptional({ enum: AquarismoPublication, default: AquarismoPublication.DRAFT })
  @IsOptional()
  @IsEnum(AquarismoPublication)
  publication?: AquarismoPublication;

  @ApiProperty({ type: [PlantTranslationDto], description: 'At least the default locale (pt-BR)' })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PlantTranslationDto)
  translations: PlantTranslationDto[];
}

/** Atualização parcial; traduções enviadas são criadas ou substituídas por idioma. */
export class UpdatePlantDto extends PartialType(CreatePlantDto) {}

export class PlantQueryDto extends LocaleQueryDto {
  @ApiPropertyOptional({ enum: ['recent', 'views'], description: 'Order by publication date or views (default: scientific name)' })
  @IsOptional()
  @IsIn(['recent', 'views'])
  sort?: 'recent' | 'views';

  @ApiPropertyOptional({ description: 'Maximum number of plants', example: 4 })
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(24)
  limit?: number;

  @ApiPropertyOptional({ description: 'Search by common or scientific name' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  q?: string;

  @ApiPropertyOptional({ enum: AquarismoWaterType })
  @IsOptional()
  @IsEnum(AquarismoWaterType)
  waterType?: AquarismoWaterType;

  @ApiPropertyOptional({ description: 'Plants tolerating this temperature (°C)', example: 25 })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiPropertyOptional({ description: 'Plants tolerating this pH', example: 6.8 })
  @IsOptional()
  @IsNumber()
  ph?: number;

  @ApiPropertyOptional({ enum: AquarismoDifficulty })
  @IsOptional()
  @IsEnum(AquarismoDifficulty)
  difficulty?: AquarismoDifficulty;

  @ApiPropertyOptional({ enum: AquarismoPlantGrowthForm })
  @IsOptional()
  @IsEnum(AquarismoPlantGrowthForm)
  growthForm?: AquarismoPlantGrowthForm;

  @ApiPropertyOptional({ enum: AquarismoPlantPlacement })
  @IsOptional()
  @IsEnum(AquarismoPlantPlacement)
  placement?: AquarismoPlantPlacement;

  @ApiPropertyOptional({ enum: AquarismoLevel, description: 'Plants that do fine with up to this much light' })
  @IsOptional()
  @IsEnum(AquarismoLevel)
  light?: AquarismoLevel;

  @ApiPropertyOptional({ description: 'Only plants that need no injected CO₂ and no more than medium light (low tech)' })
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  lowTech?: boolean;
}
