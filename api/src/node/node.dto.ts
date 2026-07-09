import { PartialType } from '@nestjs/mapped-types';
import { IsOptional, IsString } from 'class-validator';

export class CreateNodeDto {
  @IsString()
  nd_unique_identifier: string;

  @IsString()
  @IsOptional()
  nd_name: string;
}

export class UpdateNodeDto extends PartialType(CreateNodeDto) {}
