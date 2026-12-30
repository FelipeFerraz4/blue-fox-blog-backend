import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { Transform } from 'class-transformer';

/** Motivo obrigatório para suspender uma ficha do catálogo (fica visível só para quem edita). */
export class SuspendDto {
  @ApiProperty({ description: 'Why the item is being suspended (shown only to editors)', minLength: 5, maxLength: 500, example: 'Wrong temperature range, under review' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @MinLength(5, { message: 'The reason must have at least 5 characters' })
  @MaxLength(500, { message: 'The reason must have at most 500 characters' })
  reason: string;
}
