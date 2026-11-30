import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateFeatureDto {
  @ApiProperty({ example: true, description: 'true = no ar para o público; false = escondido (editores ainda veem em prévia)' })
  @IsBoolean()
  enabled: boolean;
}
